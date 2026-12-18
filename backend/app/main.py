from __future__ import annotations

import json
import re
import base64

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal
from uuid import uuid4

import firebase_admin
from firebase_admin import auth as firebase_auth, credentials
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from pymongo import ASCENDING, DESCENDING, AsyncMongoClient


APP_DIR = Path(__file__).resolve().parent
DATA_DIR = APP_DIR / "data"
MAPPING_FILE = DATA_DIR / "model_class_mapping.json"


class Settings(BaseSettings):
    app_env: str = "development"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    mongodb_uri: str = ""
    mongodb_database: str = "agrinexus"
    firebase_project_id: str = "agrinexus-9614b"
    firebase_service_account_file: str = ""
    firebase_service_account_json_base64: str = ""
    model_config = SettingsConfigDict(env_file=APP_DIR.parent / ".env", extra="ignore")


settings = Settings()
mongo_client: AsyncMongoClient | None = None
mongo_database: Any | None = None
mongodb_connected = False
firebase_ready = False

try:
    MODEL_CLASS_MAPPING: dict[str, Any] = json.loads(MAPPING_FILE.read_text(encoding="utf-8"))
except Exception:
    MODEL_CLASS_MAPPING = {"crops": {}}


@asynccontextmanager
async def lifespan(_: FastAPI):
    global mongo_client, mongo_database, mongodb_connected, firebase_ready

    try:
        if settings.mongodb_uri.strip():
            mongo_client = AsyncMongoClient(
                settings.mongodb_uri,
                serverSelectionTimeoutMS=8000,
                connectTimeoutMS=8000,
                appname="AgriNexus-API",
            )
            try:
                await mongo_client.admin.command("ping")
                mongo_database = mongo_client[settings.mongodb_database]
                await mongo_database.analyses.create_index(
                    [("uid", ASCENDING), ("record_id", ASCENDING)],
                    unique=True,
                    partialFilterExpression={"record_id": {"$type": "string"}},
                    name="user_record_id_unique",
                )
                await mongo_database.analyses.create_index(
                    [("uid", ASCENDING), ("created_at", DESCENDING)],
                    name="user_created_at_desc",
                )
                await mongo_database.knowledge_documents.create_index(
                    [("document_id", ASCENDING), ("language", ASCENDING)],
                    unique=True,
                    name="knowledge_document_language_unique",
                )
                await mongo_database.knowledge_chunks.create_index(
                    [("document_id", ASCENDING), ("language", ASCENDING), ("section_index", ASCENDING)],
                    unique=True,
                    name="knowledge_chunk_section_unique",
                )
                await mongo_database.knowledge_chunks.create_index(
                    [("language", ASCENDING), ("crop_id", ASCENDING)],
                    name="knowledge_language_crop",
                )
                await mongo_database.knowledge_sources.create_index(
                    [("source_id", ASCENDING)], unique=True, name="knowledge_source_unique"
                )
                await mongo_database.verified_product_records.create_index(
                    [("product_id", ASCENDING)], unique=True, name="verified_product_unique"
                )
                mongodb_connected = True
            except Exception as exc:
                raise RuntimeError(
                    "MongoDB connection failed. Check MONGODB_URI, the Atlas network access list, "
                    "database-user credentials, and the cluster status."
                ) from exc

        # Hosted deployments (for example Vercel) should provide the service-account
        # JSON as a private environment variable encoded with Base64. Local development
        # can continue using FIREBASE_SERVICE_ACCOUNT_FILE.
        service_json_b64 = settings.firebase_service_account_json_base64.strip()
        service_credential = None

        try:
            if service_json_b64:
                try:
                    decoded_json = base64.b64decode(service_json_b64, validate=True).decode("utf-8")
                    service_info = json.loads(decoded_json)
                except (ValueError, UnicodeDecodeError, json.JSONDecodeError) as exc:
                    raise RuntimeError(
                        "FIREBASE_SERVICE_ACCOUNT_JSON_BASE64 is not valid Base64-encoded JSON."
                    ) from exc

                service_project_id = str(service_info.get("project_id", ""))
                if service_project_id != settings.firebase_project_id:
                    raise RuntimeError(
                        "The Firebase service-account project_id does not match FIREBASE_PROJECT_ID."
                    )
                service_credential = credentials.Certificate(service_info)

            elif settings.firebase_service_account_file.strip():
                service_file = Path(settings.firebase_service_account_file).expanduser()
                if not service_file.is_file():
                    raise RuntimeError(
                        "FIREBASE_SERVICE_ACCOUNT_FILE does not point to an existing Firebase Admin JSON file."
                    )
                service_credential = credentials.Certificate(str(service_file))

            if service_credential is not None:
                if not firebase_admin._apps:
                    firebase_admin.initialize_app(
                        service_credential,
                        {"projectId": settings.firebase_project_id},
                    )
                firebase_ready = True
        except Exception as exc:
            raise RuntimeError(
                "Firebase Admin initialization failed. Check the private service-account configuration "
                "and confirm it belongs to the AgriNexus Firebase project."
            ) from exc

        yield
    finally:
        if mongo_client is not None:
            await mongo_client.close()
        mongo_client = None
        mongo_database = None
        mongodb_connected = False
        firebase_ready = False


app = FastAPI(title="AgriNexus API", version="1.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


def database():
    if mongo_database is None or not mongodb_connected:
        raise HTTPException(
            status_code=503,
            detail="MongoDB is unavailable. Configure and start the backend using backend/.env.",
        )
    return mongo_database


async def current_uid(authorization: str | None = Header(default=None)) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="A Firebase ID token is required.")
    if not firebase_ready:
        raise HTTPException(
            status_code=503,
            detail="Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT_FILE locally or FIREBASE_SERVICE_ACCOUNT_JSON_BASE64 in the hosting environment.",
        )
    token = authorization.split(" ", 1)[1].strip()
    try:
        decoded = firebase_auth.verify_id_token(token, check_revoked=True)
        return str(decoded["uid"])
    except Exception as exc:
        raise HTTPException(
            status_code=401,
            detail="The Firebase ID token is invalid, expired, or revoked. Please sign in again.",
        ) from exc


class SourceReference(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str = Field(min_length=1, max_length=300)
    url: str = Field(min_length=1, max_length=2000)


class AdvisorySection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    heading: str = Field(min_length=1, max_length=300)
    content: str = Field(max_length=20000)


class AdvisorySnapshot(BaseModel):
    model_config = ConfigDict(extra="ignore")
    available: bool = False
    document_id: str | None = None
    language: Literal["en", "ur"] = "en"
    canonical_name: str | None = None
    category: str | None = None
    mapping_status: str | None = None
    source_review_status: str | None = None
    chemical_advice_status: str | None = None
    no_medicine_recommendation: bool = False
    notice: str | None = None
    sections: list[AdvisorySection] = Field(default_factory=list)
    references: list[SourceReference] = Field(default_factory=list)


class AnalysisCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    record_id: str | None = Field(default=None, min_length=1, max_length=100)
    created_at: datetime | None = None
    crop_id: str = Field(min_length=1, max_length=40)
    crop: str = Field(min_length=1, max_length=80)
    status: str = Field(pattern="^(recognized|healthy|low_confidence|unknown|invalid_image|error)$")
    disease: str | None = Field(default=None, max_length=120)
    model_label: str | None = Field(default=None, max_length=200)
    language: Literal["en", "ur"] = "en"
    advisory_document_id: str | None = Field(default=None, max_length=100)
    advisory: AdvisorySnapshot | None = None
    confidence: float = Field(ge=0, le=1)
    model_version: str | None = Field(default=None, max_length=100)
    message: str | None = Field(default=None, max_length=2000)
    symptoms: list[str] = Field(default_factory=list, max_length=40)
    causes: list[str] = Field(default_factory=list, max_length=40)
    treatment: list[str] = Field(default_factory=list, max_length=40)
    prevention: list[str] = Field(default_factory=list, max_length=40)
    references: list[SourceReference] = Field(default_factory=list, max_length=30)


class AdvisoryRequest(BaseModel):
    crop_id: str = Field(min_length=1, max_length=40)
    model_label: str = Field(min_length=1, max_length=200)
    language: Literal["en", "ur"] = "en"
    confidence: float = Field(ge=0, le=1)


class AssistantQuery(BaseModel):
    question: str = Field(min_length=2, max_length=2000)
    language: Literal["en", "ur"] = "en"
    crop_id: str | None = Field(default=None, max_length=40)


def serialize_analysis(document: dict[str, Any]) -> dict[str, Any]:
    """Convert current and older MongoDB records into the stable frontend API shape."""
    document = dict(document)
    mongo_id = document.pop("_id", None)
    record_id = document.pop("record_id", None)
    document.pop("uid", None)
    document["id"] = str(record_id or mongo_id or "")
    created_at = document.get("created_at")
    if isinstance(created_at, datetime):
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        document["created_at"] = created_at.astimezone(timezone.utc).isoformat()
    return document


def localize_unavailable(language: str, reason: str) -> str:
    if language == "ur":
        return "اس فصل اور ماڈل لیبل کے لیے مستند زرعی معلومات ابھی دستیاب نہیں۔ اس نتیجے کی بنیاد پر دوا استعمال نہ کریں۔ مزید تصدیق کے لیے مقامی زرعی ماہر سے رجوع کریں۔"
    return reason or "Verified agricultural information is not available for this model class yet. Do not apply a medicine based on this result. Consult a qualified local agricultural expert."


async def resolve_sources(db, source_ids: list[str]) -> list[dict[str, str]]:
    if not source_ids:
        return []
    cursor = db.knowledge_sources.find(
        {"source_id": {"$in": list(dict.fromkeys(source_ids))}},
        {"_id": 0, "source_id": 1, "source_title": 1, "url": 1},
    )
    rows = await cursor.to_list(length=60)
    return [
        {"title": str(row.get("source_title") or row.get("source_id") or "Source"), "url": str(row.get("url") or "")}
        for row in rows if row.get("url")
    ]


def split_query_tokens(text: str) -> set[str]:
    normalized = text.lower().replace("ـ", "")
    normalized = re.sub(r"[\u064B-\u065F\u0670]", "", normalized)
    tokens = re.findall(r"[a-z0-9_]+|[\u0600-\u06FF]{2,}", normalized)
    stop = {
        "the", "and", "for", "with", "what", "how", "does", "can", "from", "this", "that", "are", "is", "in", "on", "of", "to", "my", "me",
        "کیا", "کیسے", "کیسا", "ہے", "ہیں", "میں", "کا", "کی", "کے", "اور", "سے", "کو", "پر", "یہ", "وہ", "مجھے", "بتائیں", "بتاؤ"
    }
    return {t for t in tokens if len(t) > 1 and t not in stop}


@app.get("/health")
async def health() -> dict[str, Any]:
    knowledge_count = 0
    chunk_count = 0
    if mongodb_connected and mongo_database is not None:
        try:
            knowledge_count = await mongo_database.knowledge_documents.count_documents({})
            chunk_count = await mongo_database.knowledge_chunks.count_documents({})
        except Exception:
            pass
    return {
        "status": "ok",
        "mongodb_configured": bool(settings.mongodb_uri),
        "mongodb_connected": mongodb_connected,
        "mongodb_database": settings.mongodb_database if mongodb_connected else None,
        "firebase_admin_configured": firebase_ready,
        "firebase_project_id": settings.firebase_project_id if firebase_ready else None,
        "prediction": "browser_tensorflow_js",
        "rag_documents_ingested": knowledge_count,
        "rag_chunks_ingested": chunk_count,
    }


@app.get("/api/v1/analyses")
async def list_analyses(uid: str = Depends(current_uid), limit: int = Query(default=60, ge=1, le=100)):
    collection = database().analyses
    cursor = collection.find({"uid": uid}, {"_id": 0}).sort("created_at", DESCENDING).limit(limit)
    documents = await cursor.to_list(length=limit)
    return [serialize_analysis(document) for document in documents]


@app.post("/api/v1/analyses", status_code=201)
async def create_analysis(payload: AnalysisCreate, uid: str = Depends(current_uid)):
    collection = database().analyses
    record_id = payload.record_id or str(uuid4())
    created_at = payload.created_at or datetime.now(timezone.utc)
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    document = payload.model_dump(exclude_none=True, exclude={"record_id", "created_at"})
    document.update({"uid": uid, "record_id": record_id, "created_at": created_at.astimezone(timezone.utc)})
    await collection.update_one(
        {"uid": uid, "record_id": record_id}, {"$setOnInsert": document}, upsert=True
    )
    saved = await collection.find_one({"uid": uid, "record_id": record_id}, {"_id": 0})
    if saved is None:
        raise HTTPException(status_code=500, detail="The analysis could not be confirmed after saving.")
    return serialize_analysis(saved)


@app.delete("/api/v1/analyses/{analysis_id}")
async def delete_analysis(analysis_id: str, uid: str = Depends(current_uid)):
    from bson import ObjectId
    query: dict[str, Any] = {"uid": uid, "record_id": analysis_id}
    if ObjectId.is_valid(analysis_id):
        query = {"uid": uid, "$or": [{"record_id": analysis_id}, {"_id": ObjectId(analysis_id)}]}
    result = await database().analyses.delete_one(query)
    if result.deleted_count != 1:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return {"deleted": True, "id": analysis_id}


@app.delete("/api/v1/analyses")
async def clear_analyses(uid: str = Depends(current_uid)):
    result = await database().analyses.delete_many({"uid": uid})
    return {"deleted_count": result.deleted_count}


@app.post("/api/v1/advisories")
async def get_disease_advisory(payload: AdvisoryRequest, uid: str = Depends(current_uid)):
    del uid  # Authentication is required; advisory content itself is shared reference data.
    # Match the browser-side minimum threshold as a server-side defence-in-depth check.
    # This is a conservative product threshold, not a validated model-accuracy claim.
    if payload.confidence < 0.55:
        return {
            "available": False, "status": "low_confidence", "document_id": None,
            "language": payload.language, "canonical_name": None, "category": "unknown",
            "mapping_status": "REVIEW_REQUIRED", "chemical_advice_status": "not_verified",
            "no_medicine_recommendation": True, "sections": [], "references": [],
            "notice": (
                "ماڈل کا اعتماد کم ہے۔ براہِ کرم واضح تصویر دوبارہ اپ لوڈ کریں؛ اس نتیجے کی بنیاد پر دوا استعمال نہ کریں۔"
                if payload.language == "ur" else
                "The model confidence is below the advisory threshold. Upload a clearer image; do not apply medicine based on this result."
            ),
        }
    crop_entry = MODEL_CLASS_MAPPING.get("crops", {}).get(payload.crop_id)
    if not crop_entry:
        return {
            "available": False, "status": "unsupported_crop", "document_id": None,
            "language": payload.language, "canonical_name": None, "category": "unknown",
            "mapping_status": "REVIEW_REQUIRED", "chemical_advice_status": "not_verified",
            "no_medicine_recommendation": True, "sections": [], "references": [],
            "notice": localize_unavailable(payload.language, "This crop has no installed disease model."),
        }
    mapping = next((item for item in crop_entry.get("labels", []) if item.get("model_label") == payload.model_label), None)
    if not mapping:
        return {
            "available": False, "status": "unmapped_class", "document_id": None,
            "language": payload.language, "canonical_name": None, "category": "unknown",
            "mapping_status": "REVIEW_REQUIRED", "chemical_advice_status": "not_verified",
            "no_medicine_recommendation": True, "sections": [], "references": [],
            "notice": localize_unavailable(payload.language, "This model class has no approved knowledge mapping."),
        }
    if mapping.get("kind") == "unknown":
        return {
            "available": False, "status": "unknown", "document_id": None,
            "language": payload.language, "canonical_name": None, "category": "unknown",
            "mapping_status": "SPECIAL", "chemical_advice_status": "not_applicable",
            "no_medicine_recommendation": True, "sections": [], "references": [],
            "notice": localize_unavailable(payload.language, "The model returned its Unknown class. Upload a clearer image of the selected crop."),
        }
    doc_id = mapping.get("document_id")
    if not doc_id:
        return {
            "available": False, "status": "knowledge_unavailable", "document_id": None,
            "language": payload.language, "canonical_name": mapping.get("canonical_name"),
            "category": mapping.get("category"), "mapping_status": mapping.get("mapping_status"),
            "chemical_advice_status": "not_verified", "no_medicine_recommendation": True,
            "sections": [], "references": [],
            "notice": localize_unavailable(payload.language, "No reviewed knowledge document is mapped to this model label."),
        }

    db = database()
    document = await db.knowledge_documents.find_one(
        {"document_id": doc_id, "language": payload.language}, {"_id": 0}
    )
    if not document:
        return {
            "available": False, "status": "document_not_ingested", "document_id": doc_id,
            "language": payload.language, "canonical_name": mapping.get("canonical_name"),
            "category": mapping.get("category"), "mapping_status": mapping.get("mapping_status"),
            "chemical_advice_status": "not_verified", "no_medicine_recommendation": True,
            "sections": [], "references": [],
            "notice": localize_unavailable(payload.language, "The bilingual knowledge documents have not been ingested into MongoDB yet."),
        }

    source_ids = document.get("source_ids") or mapping.get("source_ids") or []
    references = await resolve_sources(db, source_ids)
    healthy = mapping.get("kind") == "healthy"
    chemical_status = str(document.get("chemical_advice_status") or mapping.get("retrieval_rule") or "not_verified")
    source_status = str(document.get("source_review_status") or "DRAFT_PENDING_SOURCE_REVIEW")
    review_required = (
        mapping.get("mapping_status") in {"REVIEW_REQUIRED", "PROVISIONAL"}
        or source_status not in {"VERIFIED", "SOURCE_REVIEWED"}
    )
    if healthy:
        notice = (
            "یہ صحت مند پتے کی درجہ بندی ہے۔ اس نتیجے پر دوا تجویز نہیں کی جاتی۔"
            if payload.language == "ur" else
            "This is a healthy-leaf class. No medicine or pesticide is recommended for a healthy prediction."
        )
    elif review_required:
        notice = (
            "یہ معلومات ابتدائی/زیرِ جائزہ ہیں۔ ماہر کی تصدیق کے بغیر کیمیائی علاج تجویز نہیں کیا جا سکتا۔"
            if payload.language == "ur" else
            "This knowledge entry or class mapping is provisional and pending expert/source review. Do not treat it as a verified pesticide prescription."
        )
    elif chemical_status not in {"verified", "verified_product_information"}:
        notice = (
            "اس بیماری کے لیے پاکستان میں قابلِ اطلاق کسی کیمیائی علاج کی تصدیق نہیں ہوئی۔"
            if payload.language == "ur" else
            "No Pakistan-applicable chemical treatment has been verified for this entry."
        )
    else:
        notice = None

    return {
        "available": True,
        "status": "healthy" if healthy else "available",
        "document_id": doc_id,
        "language": payload.language,
        "canonical_name": mapping.get("canonical_name") or document.get("canonical_disease"),
        "category": mapping.get("category") or document.get("category"),
        "mapping_status": mapping.get("mapping_status"),
        "source_review_status": source_status,
        "chemical_advice_status": chemical_status,
        "no_medicine_recommendation": healthy or review_required or chemical_status not in {"verified", "verified_product_information"},
        "notice": notice,
        "sections": document.get("sections", []),
        "references": references,
    }


@app.post("/api/v1/assistant/query")
async def query_agricultural_knowledge(payload: AssistantQuery, uid: str = Depends(current_uid)):
    del uid
    db = database()
    query_tokens = split_query_tokens(payload.question)
    medicine_intent = bool(re.search(
        r"(medicine|medication|pesticide|fungicide|insecticide|acaricide|spray|dosage|dose|active ingredient|"
        r"دوا|دوائی|ادویات|پیسٹی سائیڈ|کیڑے مار|پھپھوندی کش|سپرے|خوراک|استعمال کی مقدار)",
        payload.question,
        re.IGNORECASE,
    ))
    if medicine_intent and await db.verified_product_records.count_documents({}) == 0:
        message = (
            "موجودہ AgriNexus علمی ذخیرے میں پاکستان کے لیے تصدیق شدہ زرعی دوا یا منظور شدہ پراڈکٹ لیبل موجود نہیں۔ میں دوا، خوراک یا سپرے کا شیڈول تجویز نہیں کر سکتا۔ متعلقہ فصل اور بیماری کے لیے مقامی زرعی ماہر اور تازہ منظور شدہ لیبل سے تصدیق کریں۔"
            if payload.language == "ur" else
            "The current AgriNexus knowledge base contains no verified Pakistani pesticide product records or approved product labels. I cannot recommend a product, dose, or spray schedule. Consult a qualified local agricultural expert and the current approved label for the crop and condition."
        )
        return {"found": False, "answer": message, "sources": [], "medicine_advice_available": False}
    if not query_tokens:
        return {"found": False, "answer": "براہ کرم اپنا سوال واضح لکھیں۔" if payload.language == "ur" else "Please enter a more specific question.", "sources": []}

    mongo_filter: dict[str, Any] = {"language": payload.language}
    if payload.crop_id:
        mongo_filter["crop_id"] = payload.crop_id
    cursor = db.knowledge_chunks.find(mongo_filter, {"_id": 0}).limit(1500)
    chunks = await cursor.to_list(length=1500)
    scored: list[tuple[int, dict[str, Any]]] = []
    withheld_chemical_sections = 0
    chemical_heading = re.compile(
        r"(chemical management|medicine recommendation|pesticide recommendation|"
        r"application instructions|product information|کیمیائی انتظام|کیمیائی علاج|"
        r"دوا کی سفارش|ادویات کی سفارش|استعمال کی ہدایات)",
        re.IGNORECASE,
    )
    for chunk in chunks:
        heading = str(chunk.get("heading", ""))
        chemical_status = str(chunk.get("chemical_advice_status", "not_verified")).lower()
        if chemical_heading.search(heading) and chemical_status not in {"verified", "verified_product_information"}:
            withheld_chemical_sections += 1
            continue
        haystack = " ".join([
            heading, str(chunk.get("content", "")),
            str(chunk.get("canonical_disease", "")), str(chunk.get("model_label", "")),
            str(chunk.get("crop", "")),
        ]).lower()
        score = sum(1 for token in query_tokens if token.lower() in haystack)
        if score:
            scored.append((score, chunk))
    scored.sort(key=lambda row: row[0], reverse=True)
    top = [row[1] for row in scored[:4]]
    if not top:
        fallback = (
            "اس سوال کے لیے علمی ذخیرے میں متعلقہ مستند معلومات نہیں ملیں۔ مزید رہنمائی کے لیے مقامی زرعی ماہر سے رابطہ کریں۔"
            if payload.language == "ur" else
            "No matching source-backed information was found in the AgriNexus knowledge base. Please consult a qualified local agricultural expert."
        )
        return {"found": False, "answer": fallback, "sources": []}

    answer_parts = []
    all_source_ids: list[str] = []
    for chunk in top:
        heading = str(chunk.get("heading") or "Retrieved information")
        content = str(chunk.get("content") or "")
        answer_parts.append(f"{heading}\n{content}".strip())
        all_source_ids.extend(chunk.get("source_ids") or [])
    sources = await resolve_sources(db, all_source_ids)
    contains_pending_review = any(
        str(chunk.get("source_review_status", "")).upper() not in {"VERIFIED", "SOURCE_REVIEWED"}
        for chunk in top
    )
    verified_product_count = await db.verified_product_records.count_documents({})
    if verified_product_count == 0:
        suffix = (
            "\n\nاہم: موجودہ AgriNexus علمی ذخیرے میں تصدیق شدہ پاکستانی زرعی دوا کے ریکارڈ دستیاب نہیں۔ یہ جواب کیمیائی دوا کا نسخہ نہیں ہے؛ استعمال سے پہلے مقامی ماہر اور تازہ منظور شدہ لیبل سے تصدیق کریں۔"
            if payload.language == "ur" else
            "\n\nImportant: The current AgriNexus knowledge base contains no verified Pakistani pesticide product records. This answer is not a chemical prescription; consult a qualified local expert and the current approved product label before use."
        )
    else:
        suffix = (
            "\n\nیہ معلومات علمی دستاویزات سے حاصل کی گئی ہیں؛ دوا کے استعمال سے پہلے متعلقہ منظور شدہ لیبل اور مقامی ماہر سے تصدیق کریں۔"
            if payload.language == "ur" else
            "\n\nThis answer is retrieved from the AgriNexus knowledge documents. Verify any pesticide use against the current applicable product label and a qualified local expert."
        )
    if contains_pending_review:
        review_notice = (
            "\n\nنوٹ: اس جواب کے کچھ علمی حصے ابھی ماخذی یا زرعی ماہر کے جائزے کے منتظر ہیں؛ انہیں حتمی تشخیص یا دوا کی ہدایت نہ سمجھیں۔"
            if payload.language == "ur" else
            "\n\nNote: Some retrieved knowledge sections are still awaiting source or agricultural-expert review. Do not treat them as a definitive diagnosis or pesticide instruction."
        )
        suffix += review_notice
    return {
        "found": True,
        "answer": "\n\n---\n\n".join(answer_parts) + suffix,
        "sources": sources,
        "withheld_unverified_chemical_sections": withheld_chemical_sections,
        "contains_pending_review": contains_pending_review,
        "medicine_advice_available": verified_product_count > 0,
    }


@app.post("/api/v1/predict")
async def prediction_not_configured():
    raise HTTPException(
        status_code=501,
        detail="Server-side prediction is not enabled. Disease classification runs in the browser using the crop-specific TensorFlow.js model.",
    )

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import yaml
import asyncio

BACKEND_DIR = Path(__file__).resolve().parents[1]
KB_DIR = BACKEND_DIR / "app" / "data" / "knowledge_base"
PRODUCTS_FILE = KB_DIR / "06_Pesticide_Information" / "verified_product_records.json"
SOURCE_FILE = KB_DIR / "07_Source_References" / "source_register.csv"
DATASET_ID = "agrinexus-bilingual-rag-2026-12"
CROP_IDS = {"wheat": "wheat", "rice": "rice", "cotton": "cotton", "tomato": "tomato", "potato": "potato"}


def parse_markdown(path: Path) -> tuple[dict[str, Any], str]:
    text = path.read_text(encoding="utf-8-sig")
    metadata: dict[str, Any] = {}
    body = text
    if text.startswith("---\n"):
        parts = text.split("---", 2)
        if len(parts) == 3:
            loaded = yaml.safe_load(parts[1]) or {}
            if isinstance(loaded, dict):
                metadata = loaded
            body = parts[2].lstrip("\n")
    return metadata, body


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "_", value)
    return value.strip("_") or "section"


def split_sections(body: str) -> list[dict[str, Any]]:
    # Split on Markdown headings while keeping every section's body with its heading.
    matches = list(re.finditer(r"(?m)^(#{1,3})\s+(.+?)\s*$", body))
    sections: list[dict[str, Any]] = []
    if not matches:
        cleaned = body.strip()
        if cleaned:
            sections.append({"heading": "Document", "section_slug": "document", "content": cleaned, "source_ids": sorted(set(re.findall(r"\[(S\d{3,})\]", cleaned)))})
        return sections
    for index, match in enumerate(matches):
        start = match.end()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(body)
        heading = match.group(2).strip()
        content = body[start:end].strip()
        content = re.sub(r"</?div(?:\s+[^>]*)?>", "", content, flags=re.IGNORECASE).strip()
        if not content:
            continue
        source_ids = sorted(set(re.findall(r"\[(S\d{3,})\]", heading + "\n" + content)))
        sections.append({
            "heading": heading,
            "section_slug": f"{index:02d}_{slugify(heading)}",
            "content": content,
            "source_ids": source_ids,
        })
    return sections


def normalize_language(metadata: dict[str, Any], relative_path: Path) -> str:
    explicit = str(metadata.get("language", "")).lower()
    if explicit in {"en", "ur"}:
        return explicit
    doc_lang = str(metadata.get("document_language", "")).lower()
    if doc_lang == "urdu" or relative_path.stem.endswith("_ur"):
        return "ur"
    return "en"


def build_documents() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    if not KB_DIR.is_dir():
        raise FileNotFoundError(f"Knowledge base folder not found: {KB_DIR}")
    documents: list[dict[str, Any]] = []
    chunks: list[dict[str, Any]] = []
    md_paths = sorted(KB_DIR.rglob("*.md"))
    for path in md_paths:
        relative = path.relative_to(KB_DIR)
        # Keep disease/condition/healthy docs, pesticide guidance, glossary, and bibliography.
        # Exclude QC reports and README from user-facing retrieval.
        if relative.parts[0].startswith("09_Quality_Control") or path.name.lower() == "readme.md":
            continue
        metadata, body = parse_markdown(path)
        language = normalize_language(metadata, relative)
        crop = str(metadata.get("crop") or "Shared")
        crop_id = CROP_IDS.get(crop.lower())
        doc_id = str(metadata.get("document_id") or f"SHARED-{slugify(str(relative.with_suffix('')))}")
        model_label = metadata.get("model_label")
        canonical = metadata.get("canonical_disease") or metadata.get("canonical_disease_name") or path.stem
        source_ids = set(str(x) for x in (metadata.get("source_ids") or []))
        source_ids.update(re.findall(r"\[(S\d{3,})\]", body))
        sections = split_sections(body)
        for section in sections:
            source_ids.update(section.get("source_ids", []))
        content_hash = hashlib.sha256((str(metadata) + body).encode("utf-8")).hexdigest()
        doc = {
            "dataset_id": DATASET_ID,
            "document_id": doc_id,
            "crop": crop,
            "crop_id": crop_id or "shared",
            "model_label": str(model_label) if model_label else None,
            "canonical_disease": str(canonical),
            "category": str(metadata.get("category") or "general_agricultural_information"),
            "language": language,
            "country": str(metadata.get("country") or "Pakistan"),
            "region": str(metadata.get("region") or "Punjab"),
            "mapping_status": str(metadata.get("mapping_status") or "NOT_APPLICABLE"),
            "source_review_status": str(metadata.get("source_review_status") or "DRAFT_PENDING_SOURCE_REVIEW"),
            "chemical_advice_status": str(metadata.get("chemical_advice_status") or "not_verified"),
            "translation_status": str(metadata.get("translation_status") or ("original" if language == "en" else "machine_translated_pending_review")),
            "source_ids": sorted(source_ids),
            "relative_path": str(relative).replace("\\", "/"),
            "content": body,
            "sections": sections,
            "content_sha256": content_hash,
            "ingested_at": datetime.now(timezone.utc),
        }
        documents.append(doc)
        for section_index, section in enumerate(sections):
            chunk_id = f"{doc_id}::{language}::{section_index:03d}"
            chunks.append({
                "dataset_id": DATASET_ID,
                "chunk_id": chunk_id,
                "document_id": doc_id,
                "crop": crop,
                "crop_id": crop_id or "shared",
                "model_label": str(model_label) if model_label else None,
                "canonical_disease": str(canonical),
                "category": doc["category"],
                "language": language,
                "heading": section["heading"],
                "section_slug": section["section_slug"],
                "section_index": section_index,
                "content": section["content"],
                "source_ids": section["source_ids"] or doc["source_ids"],
                "source_review_status": doc["source_review_status"],
                "chemical_advice_status": doc["chemical_advice_status"],
                "translation_status": doc["translation_status"],
                "ingested_at": datetime.now(timezone.utc),
            })
    return documents, chunks


def load_source_records() -> list[dict[str, Any]]:
    if not SOURCE_FILE.exists():
        return []
    with SOURCE_FILE.open("r", encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    # Merge the companion Urdu claims file into the same source records; it does not
    # create duplicate source IDs or pretend the Urdu translation has been reviewed.
    urdu_supplement = SOURCE_FILE.with_name("source_register_ur_supplement.csv")
    urdu_by_id: dict[str, dict[str, str]] = {}
    if urdu_supplement.exists():
        with urdu_supplement.open("r", encoding="utf-8-sig", newline="") as handle:
            for item in csv.DictReader(handle):
                urdu_by_id[item.get("source_id", "")] = item
    merged = []
    for row in rows:
        supplement = urdu_by_id.get(row.get("source_id", ""), {})
        merged.append({
            "dataset_id": DATASET_ID,
            **row,
            "claims_supported_ur": supplement.get("claims_supported_ur", ""),
            "urdu_translation_status": supplement.get("translation_status", "not_available"),
        })
    return merged


def load_product_records() -> list[dict[str, Any]]:
    if not PRODUCTS_FILE.exists():
        return []
    payload = json.loads(PRODUCTS_FILE.read_text(encoding="utf-8"))
    records = payload.get("records", []) if isinstance(payload, dict) else []
    # Never ingest unverified records as usable products.
    return [
        {"dataset_id": DATASET_ID, **record}
        for record in records
        if str(record.get("review_status", "")).upper() in {"VERIFIED", "VERIFIED_PRODUCT_INFORMATION"}
        and record.get("applicable_label_reference")
        and record.get("registration_reference")
    ]


async def run(dry_run: bool = False) -> None:
    docs, chunks = build_documents()
    sources = load_source_records()
    products = load_product_records()
    print(f"Prepared {len(docs)} bilingual/shared knowledge documents")
    print(f"Prepared {len(chunks)} section chunks")
    print(f"Prepared {len(sources)} source-register records")
    print(f"Prepared {len(products)} product records that pass the verified-label filter")
    if dry_run:
        return

    # Import settings after adding backend folder to sys.path.
    sys.path.insert(0, str(BACKEND_DIR))
    from app.main import settings
    if not settings.mongodb_uri.strip():
        raise RuntimeError("MONGODB_URI is empty. Configure backend/.env before ingestion.")
    from pymongo import AsyncMongoClient
    client = AsyncMongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=10000, appname="AgriNexus-RAG-Ingestion")
    try:
        await client.admin.command("ping")
        db = client[settings.mongodb_database]
        # Replace only this dataset version, leaving user analyses untouched.
        await db.knowledge_chunks.delete_many({"dataset_id": DATASET_ID})
        await db.knowledge_documents.delete_many({"dataset_id": DATASET_ID})
        await db.knowledge_sources.delete_many({"dataset_id": DATASET_ID})
        await db.verified_product_records.delete_many({"dataset_id": DATASET_ID})
        if docs:
            await db.knowledge_documents.insert_many(docs, ordered=False)
        if chunks:
            await db.knowledge_chunks.insert_many(chunks, ordered=False)
        if sources:
            await db.knowledge_sources.insert_many(sources, ordered=False)
        if products:
            await db.verified_product_records.insert_many(products, ordered=False)
        await db.rag_ingestion_runs.insert_one({
            "dataset_id": DATASET_ID,
            "completed_at": datetime.now(timezone.utc),
            "documents": len(docs),
            "chunks": len(chunks),
            "sources": len(sources),
            "verified_products": len(products),
            "status": "completed",
        })
        print("RAG ingestion completed successfully.")
    finally:
        await client.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ingest the AgriNexus bilingual Markdown RAG knowledge base into MongoDB Atlas.")
    parser.add_argument("--dry-run", action="store_true", help="Validate and count documents without connecting to MongoDB.")
    args = parser.parse_args()
    asyncio.run(run(dry_run=args.dry_run))

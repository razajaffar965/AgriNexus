# AgriNexus FastAPI backend

The backend verifies Firebase ID tokens and stores per-user analysis metadata in MongoDB Atlas. Disease inference remains browser-side with TensorFlow.js; the API does not return simulated predictions.

## Atlas configuration used by this project

- Atlas project: `Project 0` (project display name only).
- Cluster: `AgriNexus`.
- Database: `agrinexus`.
- Collection: `analyses` (created automatically with the required indexes).

The Atlas project and cluster names do not form the database name or connection hostname. Copy the exact connection string from Atlas → `AgriNexus` cluster → Connect → Drivers → Python.

## Setup (Windows PowerShell)

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set these variables in `backend/.env`:

- `MONGODB_URI`: exact Atlas Python driver URI, with your database username and password.
- `MONGODB_DATABASE=agrinexus`.
- `FIREBASE_PROJECT_ID=agrinexus-9614b`.
- `FIREBASE_SERVICE_ACCOUNT_FILE`: absolute path to the Firebase Admin service-account JSON.
- `CORS_ORIGINS`: local Vite origins, or the exact deployed frontend origin(s).

Create an Atlas database user with read/write access limited to the `agrinexus` database, and add your current public IP to the Atlas IP Access List. URL-encode reserved characters in the URI password. Store the Firebase Admin JSON outside this repository. Never put the MongoDB URI or Firebase Admin credentials in frontend source, a `VITE_` variable, or a public archive.

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/health`; it reports whether the MongoDB connection succeeded. API documentation is at `http://127.0.0.1:8000/docs`.

## API and ownership

Protected endpoints require `Authorization: Bearer <Firebase ID token>`. The backend verifies the token and derives the UID from the verified claims; clients cannot select another user's UID.

- `GET /api/v1/analyses` — list the signed-in user's records.
- `POST /api/v1/analyses` — create or idempotently synchronize an analysis record.
- `DELETE /api/v1/analyses/{analysis_id}` — delete one of the signed-in user's records.
- `DELETE /api/v1/analyses` — clear the signed-in user's records.

A unique `{uid, record_id}` index makes retrying a locally queued record idempotent. MongoDB stores analysis metadata only. The browser caches image previews locally; the images are not uploaded to MongoDB.

The `/api/v1/predict` endpoint deliberately returns HTTP 501 because disease classification is performed in the browser by TensorFlow.js.


## Bilingual RAG knowledge-base integration

The supplied bilingual Markdown RAG archive is stored under:

`backend/app/data/knowledge_base/`

The five trained browser models are stored in `public/models/{wheat,rice,cotton,tomato,potato}/`. Their exact Teachable Machine output labels are recorded in `backend/app/data/model_class_mapping.json`. Model inference remains in the browser; the backend receives the crop ID and exact model label to retrieve the language-specific knowledge document.

After configuring `backend/.env` and installing the backend requirements, run the idempotent dataset ingestion command from the `backend` directory:

```powershell
.\.venv\Scripts\python.exe scripts/ingest_knowledge_base.py --dry-run
.\.venv\Scripts\python.exe scripts/ingest_knowledge_base.py
```

The script inserts bilingual documents and section chunks into MongoDB collections `knowledge_documents` and `knowledge_chunks`, and source-register records into `knowledge_sources`. It does not modify the `analyses` collection. It replaces only rows for the dataset ID `agrinexus-bilingual-rag-2026-12` when re-run.

The health endpoint reports `rag_documents_ingested` and `rag_chunks_ingested`. The disease advisory endpoint is `POST /api/v1/advisories`; the retrieval-based assistant endpoint is `POST /api/v1/assistant/query`. Both require a Firebase ID token.

### Important class coverage notes

- The supplied Rice model outputs `Bacterial_Leaf_Blight`, `Brown_Spot`, `Healthy_Rice_Leaf`, `Leaf_Blast`, `Leaf_scald`, `Sheath_Blight`, and `Unknown`. It does not output `Leaf smut`. The three Rice classes without an established article have bilingual safety-placeholder documents and must not produce pesticide advice until reviewed.
- All five models include an explicit `Unknown` class. The frontend treats it as unknown and never asks the RAG service for treatment advice.
- Maize is present in the general crop catalogue but has no supplied trained model, so it is excluded from the disease-detection crop selector.
- The RAG product record file currently has no verified products. The application must not invent product names, dosages, or treatment prescriptions.
- Initial retrieval uses exact metadata mapping and section keyword retrieval. It is not an embedding/vector semantic-search implementation or a generative language model.

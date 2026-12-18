# AgriNexus — AI-powered agricultural assistance

AgriNexus is an existing React + TypeScript + Vite application designed for farmers in Pakistan. The current codebase is a functional frontend foundation with browser-based crop classification integration, a retrieval-based agricultural assistant, Firebase email/password authentication, English/Urdu language preferences, theme preferences, and an optional FastAPI/MongoDB service.

> **Important:** This integrated archive includes five trained TensorFlow.js crop models and the bilingual RAG source documents. It does not include private Firebase Admin credentials, your MongoDB connection string, or a live database dump. Keep your existing local `backend/.env` and root `.env.local` outside the archive. The application does not fabricate predictions, weather, mandi prices, or verified pesticide advice.

## Current functionality

- Responsive landing page, navigation, dashboard, detection, assistant, history, history detail, settings, login, signup, password reset, and about pages.
- Firebase email/password sign-up, sign-in, email verification, password reset, and sign-out. Unverified accounts are not allowed into protected pages.
- English/Urdu language preference with RTL document direction and LocalStorage persistence.
- Light, dark, and system theme preference.
- Crop selection and image upload/camera capture. Disease detection is enabled only for the five supplied trained crops: wheat, rice, cotton, tomato, and potato. Maize remains in the general crop catalogue but is not available for model-based detection until a Maize model is supplied.
- TensorFlow.js model loader with per-crop model caching, confidence handling, and explicit missing-model/error states.
- Retrieval-based agricultural assistant connected to the bilingual knowledge documents ingested into MongoDB. It uses metadata-filtered keyword retrieval and source references; it does not call a paid generative AI API or use embedding/vector semantic search. The voice UI lets users explicitly select Urdu (Pakistan) or English recognition. Speech playback depends on browser and operating-system voice availability.
- Per-user analysis history synchronized through the FastAPI backend to MongoDB when the backend is configured and reachable. Unsynced records are retained locally and retried when the API becomes available.
- MongoDB stores analysis metadata only. Image previews remain on the device where the analysis was made and are not uploaded to MongoDB.
- FastAPI verifies Firebase ID tokens and enforces user-specific history queries, inserts, and deletes.
- Weather, live mandi prices, and n8n are optional future integrations. The UI must not treat unavailable data as live.

## Requirements

- Node.js **24.12.0 or newer** and npm 10.9 or newer (the Firebase dependency tree in this project declares this Node runtime requirement).
- Python 3.11 for the optional backend.
- A Firebase project for real authentication.
- MongoDB Atlas and a Firebase Admin service account for cloud-synchronized analysis history.

## Run the frontend (Windows PowerShell)

```powershell
# Open the project directory in VS Code, then open its integrated terminal
node --version
npm --version
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To create a production build:

```powershell
npm run typecheck
npm run lint
npm run build
```

If PowerShell reports that `npm` or `node` is not recognized, install Node.js 24.12.0 or newer, restart VS Code, and reopen the terminal.

## Firebase setup

1. Create a Firebase project and register a Web App.
2. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
3. Copy the Web App configuration values into the `VITE_FIREBASE_*` variables in the root `.env.local` file.
4. Keep `VITE_API_BASE_URL=http://127.0.0.1:8000` in `.env.local` while running the backend locally.
5. Add the local development domain (for example `localhost`) to Firebase Authentication's authorized domains if it is not already present.
6. Restart Vite after editing `.env.local`.

The Firebase web configuration contains public client identifiers, not Firebase Admin credentials. Never put a service-account JSON, private key, or MongoDB URI in a `VITE_` variable or frontend source file. Until Firebase is configured, sign-up and sign-in are intentionally unavailable.

## TensorFlow.js model setup

Five Teachable Machine TensorFlow.js image models are included in this archive:

```text
public/models/
  wheat/   (model.json, metadata.json, weights.bin)
  rice/    (model.json, metadata.json, weights.bin)
  cotton/  (model.json, metadata.json, weights.bin)
  tomato/  (model.json, metadata.json, weights.bin)
  potato/  (model.json, metadata.json, weights.bin)
  model_manifest.json
```

The model loader reads the exported class names from each `metadata.json` and loads the matching `model.json` plus its referenced weight files. Do not rename the exported labels or weight shards. If you retrain a crop model, replace all files for that crop together and update `backend/app/data/model_class_mapping.json` to match its new metadata label order.

All five supplied models include an explicit `Unknown` output class. The app treats that class as unknown and never requests a disease/medicine advisory for it. The current detection selector exposes only these five trained crops; maize is not enabled for detection because no Maize model was included.

The current model confidence threshold is a conservative starting value, not a validated accuracy claim. Evaluate each model on held-out field images, unrelated plants, blurry images, healthy leaves, and different lighting/backgrounds before making performance claims.

## Connect MongoDB Atlas and run the backend (Windows PowerShell)

AgriNexus uses this configuration:

- MongoDB Atlas project: `Project 0` (the Atlas project label; it is not the database name).
- MongoDB Atlas cluster: `AgriNexus`.
- MongoDB database: `agrinexus`.
- MongoDB collection: `analyses` (created automatically on first backend startup/index creation).

### 1. Prepare MongoDB Atlas

1. Open the `Project 0` project in [MongoDB Atlas](https://cloud.mongodb.com/).
2. Open the `AgriNexus` cluster and make sure it is running.
3. Under **Security → Database & Network Access**, create a database user with a strong password and read/write access limited to the `agrinexus` database, then add your current public IP address to the IP Access List.
4. In the cluster, choose **Connect → Drivers → Python** and copy the exact connection string Atlas provides. Do not guess the hostname from the cluster name.
5. Replace the username and password placeholders in the connection string. URL-encode reserved characters in the password (for example `@`, `:`, `/`, `+`). Do not share the connection string publicly.

### 2. Prepare backend secrets

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and set:

- `MONGODB_URI` to the exact Python driver URI copied from the `AgriNexus` cluster.
- `MONGODB_DATABASE=agrinexus` (this is the database name, not `Project 0` or the cluster name).
- `FIREBASE_PROJECT_ID=agrinexus-9614b`.
- `FIREBASE_SERVICE_ACCOUNT_FILE` to the absolute path of a Firebase Admin service-account JSON file for the AgriNexus Firebase project.
- `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173` for local development.

Download the service-account file from Firebase Console → Project settings → Service accounts. Store it outside the repository, for example in `C:\Users\YOUR_USER\Documents\AgriNexusSecrets\`. Never commit it or place it in the frontend folder. The MongoDB URI and Firebase Admin private key must remain backend-only.

### 3. Start FastAPI

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/health`. A configured and reachable database should report `mongodb_connected: true`. Open `http://127.0.0.1:8000/docs` for the API schema.

### 4. Connect the frontend

In a second terminal at the project root, make sure the root `.env.local` contains:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Then run:

```powershell
npm run dev
```

The frontend obtains the signed-in user's Firebase ID token and sends it to FastAPI in the `Authorization: Bearer` header. FastAPI verifies that token with Firebase Admin and uses the verified UID for every database operation. The browser never receives the MongoDB URI.

The history hook automatically attempts to migrate records saved by the previous local-only version. New records are saved locally first, sent to MongoDB, and marked synchronized only after the API confirms the save. Failed syncs remain in a local retry queue. MongoDB stores metadata only; image previews remain cached on the same device and are not uploaded. A different device can see the analysis metadata but not the original image preview.

The backend uses PyMongo's asynchronous API. The `/api/v1/predict` endpoint intentionally returns HTTP 501 because disease classification runs in the browser using TensorFlow.js, not on the server.

## Agricultural knowledge and safety

The disease advisory service retrieves crop- and model-label-specific English or Urdu Markdown documents from MongoDB collections populated by the bilingual RAG ingestion script. The voice assistant retrieves relevant language-filtered sections using keyword matching. This is a first-stage retrieval implementation, not embedding-based semantic search or LLM-generated synthesis. Some source entries are secondary or require expert review. Treat source-review statuses as authoritative: do not treat a draft document or general source mention as a verified prescription. No chemical dosage or guaranteed treatment should be added without a current authoritative product label and applicable local registration.

## Known limitations / external configuration still required

- Firebase credentials and Authentication setup are required for real accounts.
- Five trained Teachable Machine model exports are included for wheat, rice, cotton, tomato, and potato. Validate them with held-out field images before making accuracy claims. No Maize model was supplied.
- MongoDB Atlas and Firebase Admin service-account configuration are required for cloud history synchronization. If the backend is unavailable, unsynced history remains queued locally until it can be retried.
- No production weather provider, live mandi source, n8n workflow, or cloud image storage is connected.
- Urdu translation coverage and RTL alignment should be reviewed screen-by-screen by a fluent Urdu speaker.
- Browser speech recognition and Urdu voice availability vary by browser, operating system, and device. Use current Chrome or Edge over HTTPS/localhost, allow microphone access, select the language being spoken, and install an Urdu (Pakistan) speech voice in the operating system if no Urdu voice is listed. Browser speech recognition may require internet access and cannot reliably understand Urdu-English code-switching in one recognition session; switch the input-language selector for the language you are speaking.
- No claim of model accuracy or agronomic efficacy should be made without independent validation.


## Trained models and bilingual RAG

Five supplied Teachable Machine TensorFlow.js models are installed under `public/models/{wheat,rice,cotton,tomato,potato}/`. The exact output labels from each model `metadata.json` are recorded in `backend/app/data/model_class_mapping.json`. Every supplied model includes an explicit `Unknown` output; that result never triggers a disease or medicine advisory. Maize remains in the general crop catalogue but is not available in model-based disease detection because no Maize model was supplied.

The bilingual Markdown knowledge base is stored under `backend/app/data/knowledge_base/`. After configuring `backend/.env` and installing requirements, run the ingestion script from the `backend` folder:

```powershell
.\.venv\Scripts\python.exe scripts/ingest_knowledge_base.py --dry-run
.\.venv\Scripts\python.exe scripts/ingest_knowledge_base.py
```

The ingestion script writes language-specific documents to `knowledge_documents`, section chunks to `knowledge_chunks`, source-register rows to `knowledge_sources`, and only sufficiently verified product records to `verified_product_records`. It is scoped to its dataset ID and does not delete user analysis records. The API retrieves advisories by exact crop/model-label mapping and selected language. The voice assistant uses language-filtered keyword retrieval over the ingested chunks, with unverified chemical sections withheld and explicit pending-review notices. Medicine/dose/spray-schedule questions are declined while the verified pesticide-product collection is empty. Embedding-based semantic search and LLM synthesis are not included in this integration.

**Important model/RAG alignment note:** The supplied Rice model outputs `Bacterial_Leaf_Blight`, `Brown_Spot`, `Healthy_Rice_Leaf`, `Leaf_Blast`, `Leaf_scald`, `Sheath_Blight`, and `Unknown`. It does not output the planned `Leaf smut` class. Rice Leaf Blast, Leaf Scald, and Sheath Blight currently have bilingual safety-placeholder documents pending source review; they must not produce chemical recommendations. The existing Rice Leaf Smut article is retained but is not mapped to a current model output. Confirm whether this is intentional or retrain/update the model and mapping before public use.

The supplied product-record file currently has no product records that pass the verified-label filter. Accordingly, the application provides disease information and management guidance but withholds unverified chemical recommendations. All mapping/document review statuses must be respected.

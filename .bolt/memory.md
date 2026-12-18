# Project memory

## Product intent & audience

- AgriNexus: agricultural AI platform for crop disease detection, targeting farmers/agricultural users (Pakistan-focused; Urdu support, mandi prices, PARC/Punjab/Sindh agriculture references).
- Phase 1 = hackathon MVP (landing, dashboard, detection flow, history, settings); Phase 2 (weather, n8n, RAG, mandi prices, Urdu, PWA) must be scaffolded as architecture only — never faked as live functionality.
- Analysis pipeline: user selects crop → uploads image (upload, drag-drop, or camera) → prediction → one of six result states: recognized disease (symptoms/treatment/prevention), healthy crop, low-confidence, unknown disease, invalid image, error. Unknown-disease logic belongs in the Python ML backend; frontend only displays backend status and never conflates low confidence with a new disease.

## Brand personality & voice

- Professional, trustworthy, honest — explicitly labeled demo/placeholder states; no fabricated data (weather, prices, references) presented as live.
- Farmer-friendly guidance; treatment advice defers to qualified agricultural experts rather than inventing pesticide recommendations.
- Exact copy exists for unknown-disease notification ("DISEASE NOT RECOGNIZED" messaging) and low-confidence state; use verbatim.

## Visual design & UX direction

- Mobile-first responsive (Android phones → desktop); large touch-friendly buttons, responsive image uploader, camera capture, lightweight animations.
- PWA-ready (manifest in place); camera permission denial must explain HTTPS/localhost requirement.
- Dashboard widgets for weather and mandi prices render as clearly marked "Coming Soon" / "Not connected" placeholders.
- Accessible form controls, proper loading/error/empty states throughout; design should be distinctive, not cookie-cutter.

## Decisions, constraints & rationale

- Stack: Vite + React + Tailwind; lucide-react icons; `@/` path alias; routing and charting libraries added; clsx + tailwind-merge installed for class utilities. No other UI-theme/icon packages without need.
- All prediction requests go through a single API service (`src/services/diseaseApi.ts`-style) targeting `POST /api/v1/predict` with `VITE_API_BASE_URL` env var; a mock adapter cycles through all result states until the real Python FastAPI backend is connected. Response contract: `{status, crop, disease, confidence, symptoms, causes, treatment, prevention, references}`.
- Separate scaffolded service layers: workflowService (n8n webhooks, optional — app works fully without n8n), weatherService (future Open-Meteo or similar), storageService (LocalStorage history now, DB adapter ready later).
- Centralized translation system (English + full Urdu strings implemented, RTL support working via Settings).
- Zero-expense constraint: free/OSS tools only, no paid APIs/DBs/auth for MVP; LocalStorage for history; secrets never in frontend env vars.
- Structure: `src/{components/{common,layout,dashboard,detection,results},pages,services,data,hooks,context,utils}`; pages include Home, Dashboard, DiseaseDetection, AnalysisHistory, About/Settings.
- `.env.example`, README, and docs for FastAPI/n8n integration and mock→real API swap are deliverables.
- Build and typecheck pass; dev server could not be visually verified — browser testing (especially camera flow) delegated to user.

## Open questions & assumptions

- Visual/runtime behavior unverified in a browser; camera flow on real Android device untested.
- Real Python ML backend, Kaggle-trained model, and dataset readiness are pending; unknown-detection thresholds to be tuned there.
- Choice of weather provider and mandi price data source not finalized (Open-Meteo suggested).
- Which exact crops/diseases ship in the verified reference library may need expansion as datasets grow.
- Free hosting limits for frontend/backend documented separately but provider not chosen.
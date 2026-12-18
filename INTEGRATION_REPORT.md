# AgriNexus integration report

## Integrated components

- Five supplied TensorFlow.js crop models are installed in `public/models/{wheat,rice,cotton,tomato,potato}/`.
- The browser loads the selected crop model and reads the exported class order from `metadata.json`.
- The exact exported model labels are mapped to bilingual knowledge-document IDs in `backend/app/data/model_class_mapping.json`.
- The bilingual Markdown knowledge base is installed in `backend/app/data/knowledge_base/`.
- `backend/scripts/ingest_knowledge_base.py` loads the documents, section chunks, source-register records and only sufficiently verified pesticide records into MongoDB.
- FastAPI exposes authenticated disease-advisory and knowledge-assistant endpoints.
- The React disease-detection result requests the correct language-specific advisory after a recognized or healthy model result.
- The React assistant queries the backend knowledge chunks.
- User analysis metadata is synchronized to the MongoDB `analyses` collection through Firebase ID-token authentication. Image previews remain local to the device.

## Model export validation

All five supplied models are valid JSON model exports with their referenced weight files present. Their final Dense output-unit counts match the number of labels in `metadata.json`:

| Crop | Model labels / output units |
|---|---:|
| Wheat | 4 |
| Rice | 7 |
| Cotton | 8 |
| Tomato | 11 |
| Potato | 4 |

The runtime mapping labels match each model metadata label list in the same order.

## Actual trained-model label differences

The integration follows the actual exported `metadata.json` files, not the earlier planned label list.

- Wheat: `Healthy`, `septoria`, `stripe_rust`, `Unknown`.
- Rice: `Bacterial_Leaf_Blight`, `Brown_Spot`, `Healthy_Rice_Leaf`, `Leaf_Blast`, `Leaf_scald`, `Sheath_Blight`, `Unknown`.
- Cotton: `Bacterial_Blight_of_Cotton`, `Curl_Virus`, `Healthy_Leaf`, `Herbicide_Growth_Damage`, `Leaf_Hopper_Jassids`, `Leaf_Redding`, `Leaf_Variegation`, `Unknown`.
- Tomato: `Tomato__Target_Spot`, `Tomato__Tomato_mosaic_virus`, `Tomato_YellowLeaf__Curl_Virus`, `Tomato_Bacterial_spot`, `Tomato_Early_blight`, `Tomato_healthy`, `Tomato_Late_blight`, `Tomato_Leaf_Mold`, `Tomato_Septoria_leaf_spot`, `Tomato_Spider_mites_Two_spotted_spider_mite`, `Unknown`.
- Potato: `Potato___Early_blight`, `Potato___healthy`, `Potato___Late_blight`, `Unknown`.

Every supplied model includes an `Unknown` class. The application never sends `Unknown` to advisory retrieval. Maize is not shown in disease detection because no Maize model was supplied.

The supplied Rice model does not output `Leaf smut`. It outputs Leaf Blast, Leaf Scald and Sheath Blight instead. Bilingual safety-placeholder articles exist for those three labels, but they remain review-required and must not produce chemical recommendations. The Rice Leaf Smut article is retained in the knowledge-base source folder but is not mapped to a model output.

## RAG ingestion dry-run

The ingestion script was run in dry-run mode (no MongoDB write was performed):

- Knowledge documents prepared: 68.
- Section chunks prepared: 681.
- Source-register records prepared: 15.
- Product records passing the verified-label filter: 0.
- Chunks with source IDs: 220.
- Chunks without source IDs: 461.
- All source IDs referenced by document metadata exist in the supplied source register.
- All 58 language-specific document paths referenced by mapped model labels exist and their document IDs match.

The ingestion script is idempotent for its dataset ID `agrinexus-bilingual-rag-2026-12` and does not delete the `analyses` collection. It replaces only documents, chunks, source rows and product rows belonging to that dataset ID.

## Safety and evidence limitations

- The supplied pesticide product file contains no product records that pass the verified registration-and-label filter. The integrated system therefore withholds unverified chemical prescriptions.
- 23 model labels have `PROVISIONAL` or `REVIEW_REQUIRED` mapping status; the backend marks those advisories as requiring review and disables medicine recommendations.
- Most supplied knowledge documents remain `DRAFT_PENDING_SOURCE_REVIEW` or otherwise pending review. The app displays a review notice rather than treating such content as verified treatment advice.
- 461 chunks currently have no source IDs. Do not represent claims in those chunks as individually cited. Add real supporting source references and expert review before relying on them for high-stakes guidance.
- The assistant uses language-filtered keyword retrieval over MongoDB chunks. It does not implement embedding generation, vector search, or LLM synthesis. Disease detection uses exact crop/model-label document mapping.

## Validation performed in this workspace

- Python `compileall` passed for backend application and scripts.
- TypeScript/TSX syntax transpilation passed for 48 source files (syntax-only, not a full semantic typecheck).
- 27 strict JSON files validated successfully. `tsconfig` files are JSONC and are intentionally excluded from strict JSON parsing.
- All five model weight references exist.
- All five model output sizes match metadata label counts.
- All model mapping labels match their metadata labels in order.
- All mapped English and Urdu document paths exist; their document IDs match the ingestion metadata.
- RAG ingestion dry-run completed successfully.
- ZIP integrity is checked after packaging.

## Not verified in this workspace

- A full frontend TypeScript typecheck, ESLint run or Vite production build was not completed. The workspace Node runtime was 22.16.0, while this project specifies Node 24.12.0 or newer; dependency installation did not complete in the workspace.
- A live MongoDB ingestion or API request was not run because the user's private `backend/.env` and Firebase Admin service-account JSON were intentionally not included in the upload.
- Actual crop-prediction quality, disease accuracy and field performance were not independently evaluated.
- Urdu voice recognition and speech synthesis depend on the user's browser, operating system and available speech services and need device-level testing.

## Required steps after extracting this archive

1. Keep the user's existing private `backend/.env` and root `.env.local`; do not overwrite them with example files.
2. Use Node.js 24.12.0 or newer for the frontend.
3. From `backend`, install requirements into the existing Python 3.11 virtual environment.
4. Run `python scripts/ingest_knowledge_base.py --dry-run` and inspect the counts.
5. Run `python scripts/ingest_knowledge_base.py` once to ingest the knowledge base into the configured MongoDB database.
6. Start FastAPI and check `/health`. Confirm `mongodb_connected` is true and the RAG document/chunk counts are non-zero.
7. Start Vite and test one crop at a time, then test both languages, Unknown results, healthy results and analysis history.
8. Do not enable medicine-prescription language until applicable product records and labels have been verified and source review is complete.

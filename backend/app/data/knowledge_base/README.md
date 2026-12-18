# AgriNexus RAG Knowledge Base (DRAFT v0.1, 2026-12-17)

**Status: DRAFT. Not ready for farmer-facing chemical advice.**

## Honest scope
Research in this session was limited: 15 web sources were retrieved (Pakistani wheat-rust advisories via news reports, DPP regulator context, cotton dataset descriptions). No product-level pesticide registration data or labels were reachable, so `verified_product_records.json` is empty and every non-healthy document carries the mandated "no verified Pakistan-applicable chemical recommendation" statement. Most disease biology is unsourced background knowledge and is marked unverified.

## Folders
01-05 crop documents; 06 pesticide verification (kept separate); 07 source register and bibliography; 08 RAG metadata (class_mapping.json, document_metadata.json, retrieval_test_cases.json); 09 quality control.

## Status labels
- Mapping: VERIFIED / PROVISIONAL / REVIEW_REQUIRED
- source_review_status: DRAFT_PENDING_SOURCE_REVIEW
- chemical_advice_status: not_verified / not_applicable

## RAG use
1. Look up (crop, original model label) in `class_mapping.json` (exact match; never fuzzy match across crops).
2. Load only the mapped document; chunk by `##` section, attaching document_id, crop and source_ids to each chunk.
3. Keep Section 8 and 9 together. If `retrieval_rule` is `no_medicine_recommendation`, never return chemical content.
4. For REVIEW_REQUIRED classes, return an uncertainty message and expert referral.
5. Run `retrieval_test_cases.json` before release.


---

## Bilingual support (English + Urdu) - added 2026-12-17

**Status:** the Urdu documents are **machine_translated_pending_review**. They are AI translations of the English documents and have NOT been reviewed by a human Urdu speaker, an agricultural expert or a plant pathologist. The English files are unchanged and remain the source of truth.

### Organisation
- English: `NN_Crop/name.md` (unchanged). Urdu: `NN_Crop/name_ur.md` in the same folder, e.g. `01_Wheat/stripe_rust_ur.md`.
- Pesticide information: `06_Pesticide_Information/pesticide_safety_guidance_ur.md`, `registration_verification_ur.md`. `verified_product_records.json` is empty, so there is nothing to translate.
- Sources: `07_Source_References/bibliography_ur.md` and `source_register_ur_supplement.csv` (Urdu explanation of what each source supports). Titles, dates and URLs stay in the original language; `source_register.csv` is unchanged.
- Glossary: `bilingual_agricultural_glossary.md` (107 terms).
- Metadata: `08_RAG_Metadata/bilingual_document_metadata.json`, `bilingual_class_mapping.json`, `bilingual_retrieval_test_cases.json`. The original `class_mapping.json`, `document_metadata.json` and `retrieval_test_cases.json` are unchanged.
- Reports: `09_Quality_Control/translation_review_report.md`, `bilingual_qc_report.md`, `inconsistencies_found.md`.

### How the pair is linked
English and Urdu files carry the same `document_id` (e.g. AGN-WHT-003) and the same `model_label`, `canonical_disease`, `mapping_status`, `source_ids`, `source_review_status` and `chemical_advice_status`. Urdu front matter adds `language: ur`, `text_direction: rtl`, `translation_status` and `counterpart_document`. Language codes: `en`, `ur`. JSON property names and original model labels are always English/unchanged.

### Retrieval by language
1. Look up (crop, original model label) in `bilingual_class_mapping.json` (key `crop|label`).
2. Pick `documents[selected_language]`. If the Urdu file is missing, fall back to English and tell the user.
3. Chunk each file by `##` section. Keep sections 8 (chemical) and 9 (safety) in one chunk; use chunk id `document_id::language::chunk_group`. Attach document_id, crop, model_label, canonical_disease, language, source_ids, source_review_status, chemical_advice_status and translation_status to every chunk.
4. Healthy classes (`no_medicine_recommendation`) must never return chemical content. REVIEW_REQUIRED classes return an uncertainty response. Never merge documents of different crops.
5. Urdu files wrap content in `<div dir="rtl" lang="ur">`; strip or keep it in the front end, and render Urdu with a Nastaliq-capable font (e.g. Noto Nastaliq Urdu).

### Adding a new disease in both languages
Create the English file first (all 12 sections, source IDs, exact model label), register the label in `class_mapping.json`, add `name_ur.md` with the same `document_id`, copy numbers, product names and safety warnings exactly, mark `machine_translated_pending_review`, then add both to the bilingual metadata and add English and Urdu test cases.

### Rules that never change
Preserve original labels exactly (including truncated ones); do not turn a PROVISIONAL mapping into VERIFIED during translation; never make a treatment sound more certain in Urdu than in English; keep every source ID; any numerical value, product name, interval or warning must be identical in meaning in both languages.


## Actual trained model alignment (18 December 2026)

The currently supplied five TensorFlow.js models are the source of truth for prediction labels. See `08_RAG_Metadata/model_class_mapping.json` and `08_RAG_Metadata/model_aligned_bilingual_retrieval_tests.json`. The earlier planned class mappings are preserved under `planned_*_before_trained_exports.json`.

Important: the Rice model outputs `Leaf_Blast`, `Leaf_scald` and `Sheath_Blight`; the RAG corpus only has safety placeholders for these labels. The Rice model does not output `Leaf smut`, although a Leaf smut knowledge article is retained for possible future use. Each model's `Unknown` output must never trigger an advisory. Maize has no supplied trained model.

The pesticide product record file currently contains no verified product records. This knowledge base can provide disease explanations and management information, but it must not produce a chemical pesticide prescription until a Pakistan-applicable current product label and registration have been verified.

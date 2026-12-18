# Inconsistencies Found in the Existing Package (recorded, NOT silently corrected)

All English files were left unchanged. Items below are for the project team to decide.

1. **Language value format.** Existing `document_metadata.json` uses `language: "English"` and the English front matter uses `document_language: English`; the bilingual spec uses codes `en`/`ur`. The original values were kept; `bilingual_document_metadata.json` uses `language: en|ur` plus `language_name`.
2. **Document IDs.** Existing IDs are globally numbered (e.g. AGN-TOM-015, AGN-POT-025), not per crop and not like the illustrative `wheat_septoria`. They were kept as-is and shared by both languages.
3. **Pesticide files have no document ID** in the original. `AGN-PST-001` and `AGN-PST-002` were assigned only inside the bilingual metadata and the Urdu files; the English originals do not carry them.
4. **Duplicate label across crops.** `Healthy` exists for both Wheat and Rice; lookup must use crop + label (`lookup_key` added in the bilingual mapping).
5. **Weak citation on a healthy document.** `healthy_wheat.md` cites S001 (a rust news report) for general monitoring advice; it does not describe healthy leaves.
6. **VERIFIED healthy mappings** rest on the trivial identity of the label, not on literature review; `stripe_rust` is VERIFIED mostly from news/Indian sources for synonymy and causal agent.
7. **Source S011 count discrepancy** (text mentions both 'seven' and 'eight' classes) is already noted in the English QC files and is carried into the Urdu supplement.
8. **Secondary sources.** Pakistani advisory content comes from news reports of departmental advisories, not the original advisories (already recorded in `source_verification_report.md`).
9. **Original English `retrieval_test_cases.json`** is not language-aware; it was kept and `bilingual_retrieval_test_cases.json` was added beside it.
10. **Product records are empty**, so no pesticide record exists to translate; any future record must be added in both languages with identical numbers and units.

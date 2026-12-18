# Bilingual QC Report (2026-12-17)

Automated checks run on the final package.

| # | Check | Result |
|---|---|---|
| 1 | All 40 original files present and byte-identical (README excepted) | PASS |
| 2 | Original README text preserved verbatim (new section appended only) | PASS |
| 3 | Every English knowledge document has an Urdu counterpart (27/27) | PASS |
| 4 | Urdu files are valid UTF-8 | PASS |
| 5 | Front-matter fields (id, crop, label, canonical, category, mapping, statuses, source_ids) identical in both languages | PASS |
| 6 | All numbers/units (digits) identical between English and Urdu bodies | PASS |
| 7 | All [S###] citations and URLs identical between English and Urdu | PASS |
| 8 | Original model labels exact in every Urdu document | PASS |
| 9 | No-verified-chemical statement present in Urdu exactly where present in English; healthy docs carry no chemical text | PASS |
| 10 | Every Urdu document is substantively Urdu script | PASS |
| 11 | Urdu documents carry RTL wrapper | PASS |
| 12 | pesticide_safety_guidance: numbers and source IDs identical | PASS |
| 13 | pesticide_safety_guidance: digits equal (English vs Urdu body) | PASS |
| 14 | pesticide_safety_guidance: [S###] equal | PASS |
| 15 | registration_verification: numbers and source IDs identical | PASS |
| 16 | registration_verification: digits equal (English vs Urdu body) | PASS |
| 17 | registration_verification: [S###] equal | PASS |
| 18 | No dose/product unit words introduced in Urdu documents | PASS |
| 19 | verified_product_records.json preserved (0 records; nothing to translate) | PASS |
| 20 | All JSON files valid | PASS |
| 21 | 07_Source_References/source_register.csv: consistent column count (15 records) | PASS |
| 22 | 07_Source_References/source_register_ur_supplement.csv: consistent column count (15 records) | PASS |
| 23 | Urdu source supplement covers every source ID | PASS |
| 24 | bilingual_class_mapping preserves all 27 original entries (labels, canonical names, statuses, rules) unchanged | PASS |
| 25 | All Urdu mapping paths exist | PASS |
| 26 | Healthy classes keep no_medicine_recommendation (5) | PASS |
| 27 | Mapping statuses unchanged vs original | PASS |
| 28 | All 27 model labels from the task list present exactly once (by crop) | PASS |
| 29 | Bilingual metadata: every document_id has exactly one en and one ur entry | PASS |
| 30 | Retrieval test cases consistent with mapping and files (32 tests) | PASS |
| 31 | Each EN test has an equivalent UR test (same doc id, same chemical permission) | PASS |
| 32 | Glossary file exists with Urdu content | PASS |

**Overall: ALL CHECKS PASSED**

Limits of these checks: they verify structure, numbers, labels, citations, statuses and the no-verified-chemical statements. They cannot verify Urdu fluency, terminology or agricultural correctness - that is what the translation review is for.

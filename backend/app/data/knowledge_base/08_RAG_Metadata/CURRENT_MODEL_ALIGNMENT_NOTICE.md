# Current model alignment notice

`model_class_mapping.json` is the current source of truth and matches the actual `metadata.json` files supplied in `agents.zip`. `planned_class_mapping_before_trained_exports.json` and `planned_bilingual_class_mapping_before_trained_exports.json` preserve the older planned class lists for traceability. Do not use the planned maps for live prediction routing.

Rice mismatch: the model outputs `Leaf_Blast`, `Leaf_scald`, and `Sheath_Blight`; each currently has only a safety placeholder. The model does not output `Leaf smut`, so the Leaf smut RAG article is not routed by model prediction.

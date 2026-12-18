# AgriNexus integration audit — supplied assets

## Assets integrated
- Five TensorFlow.js Teachable Machine models copied to `public/models/{wheat,rice,cotton,tomato,potato}`.
- Bilingual Markdown knowledge base copied to `backend/app/data/knowledge_base/`.
- Exact model output labels read from each exported `metadata.json` and mapped in `backend/app/data/model_class_mapping.json`.

## Important class differences
- Rice model labels are `Bacterial_Leaf_Blight`, `Brown_Spot`, `Healthy_Rice_Leaf`, `Leaf_Blast`, `Leaf_scald`, `Sheath_Blight`, `Unknown`. The provided RAG corpus has a Leaf smut article, but the supplied Rice model does not output Leaf smut. Three Rice model labels have safety-only placeholder articles pending source review.
- Each supplied model includes an `Unknown` output class. It is handled as unknown and never retrieves advice.
- The application lists Maize in its general crop catalog, but no Maize model was supplied. Maize is therefore not offered in the disease-detection crop selector.
- The full actual cotton label `Herbicide_Growth_Damage` and full tomato label `Tomato_YellowLeaf__Curl_Virus` are taken from the supplied model metadata; the existing RAG documents remain review-required where their underlying identity was not fully confirmed.

## Medicine safety
The supplied `verified_product_records.json` contains zero verified product records. The integrated API therefore does not invent pesticide products or dosage instructions. It returns the existing knowledge document and its verification status; chemical treatment must remain withheld unless verified product records are added.

## Retrieval implementation
The initial RAG integration uses exact crop + model label mapping and language-specific document retrieval from MongoDB. The assistant uses lightweight keyword retrieval over ingested RAG sections. This is a grounded retrieval implementation, not an embedding/vector semantic-search implementation and not a generative model.

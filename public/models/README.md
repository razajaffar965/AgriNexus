# AgriNexus trained browser models

These five TensorFlow.js models were copied from the supplied `agents.zip` exports.

Supported disease-detection crop IDs: `wheat`, `rice`, `cotton`, `tomato`, `potato`.
Each folder contains the original Teachable Machine `model.json`, `metadata.json`, and referenced weight file(s). Do not rename weight shards or edit label order: output indices correspond to the ordered `labels` array in each metadata file.

The `Unknown` class is handled as an unknown result and must never retrieve a treatment document. Maize is not included because no maize model was supplied.

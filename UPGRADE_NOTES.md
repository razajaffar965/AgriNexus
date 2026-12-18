# AgriNexus upgrade notes — 16 December 2026

## Changes in this delivery

- Enforced Firebase email verification at sign-in and when restoring an authentication session. An unverified Firebase account is signed out and cannot enter protected pages.
- Improved the navbar and mobile navigation contrast in dark mode.
- Corrected the landing-page description so it accurately states that installed TensorFlow.js models run in the browser (the image is not automatically sent to a disease API).
- Added a Node.js runtime requirement matching the Firebase dependency engine requirement (`>=24.12.0`) and pinned the recommended runtime in `.nvmrc`.
- Replaced outdated setup documentation with the current frontend/backend architecture, PowerShell commands, Firebase setup, model export instructions, and explicit external-configuration limitations.
- Added empty per-crop model integration folders and instructions. No fake model files or predictions were added.

## Existing functionality confirmed in the supplied source

- `App.tsx` already initializes Theme, Language, and Auth providers and already registers the current pages and protected routes. Earlier audit commentary suggesting those providers/routes were absent was incorrect; the source supplied in the ZIP contains them.
- Firebase web initialization is optional and fails closed when configuration is missing.
- The disease classifier is browser-side TensorFlow.js and requires genuine crop-specific model exports.
- The voice assistant uses browser speech APIs and local retrieval/template answers; it is not a paid generative-AI integration.
- The FastAPI backend has Firebase token verification and MongoDB metadata endpoints, but the frontend analysis-history hook is still browser-local and is not yet synchronized with MongoDB.

## Not completed / requires additional work or external assets

- Trained and independently validated TensorFlow.js models for all six crops.
- Firebase project configuration and live authentication testing.
- MongoDB Atlas connection, Firebase Admin service-account setup, and frontend-to-backend history synchronization.
- Specific, reviewed agricultural publications for every disease/treatment knowledge entry. Existing generic institutional references should be replaced with exact document references before production use.
- Complete professional Urdu translation and fluent-speaker RTL review across all pages.
- Production weather provider, mandi price source, cloud image storage, n8n workflows, account-data deletion workflow, and production deployment configuration.

## Validation

- ZIP archive integrity check passed.
- `package.json` and `package-lock.json` parse as valid JSON and their declared Node/npm engines match.
- Backend Python source passed `py_compile` syntax validation.
- A frontend build/typecheck could not be completed in this execution environment: it provides Node 22.16.0 while this dependency lock requires Node 24.12.0 or newer, and npm dependency installation could not complete because required registry packages were unavailable. Run the documented install, typecheck, lint, and build commands on Node 24.12+ before deployment.

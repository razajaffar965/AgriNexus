# AgriNexus bilingual voice assistant update

## What changed
- Added a visible Urdu / English microphone-input selector. Recognition uses `ur-PK` or `en-US` explicitly; the browser Web Speech API does not provide dependable automatic Urdu-English code-switch detection.
- Improved recognition transcript assembly, microphone/network/permission error messages, and cleanup when recognition ends.
- Speech playback now splits Urdu-script and Latin-script sections, selects an installed Urdu or English browser voice where available, and warns when no Urdu voice is installed.
- Added common Urdu-script and Roman-Urdu crop/disease/farming vocabulary aliases to the retrieval search.
- Urdu-script and common Roman-Urdu questions can trigger Urdu response framing even when the site interface is set to English.
- Fixed a retrieval topic-selection issue where the presence of generic keywords could make every disease answer select the symptoms section.

## Run and test
1. Use Node.js 24.12.0 or newer (see `.nvmrc`) and npm 10.9 or newer.
2. Copy `.env.example` to `.env` in the project root if you also need Firebase login.
3. Run `npm ci`, then `npm run dev`.
4. Open the app in current Chrome or Edge on `localhost` or HTTPS.
5. Allow microphone access. On the assistant page, select اردو and ask a short Urdu question; then select English and ask an English question.
6. Press Listen on each answer to test speech output.

## Device/browser requirements and honest limitations
- Browser speech recognition is not uniformly supported. Chrome/Edge are the recommended browsers; some browser speech-recognition services require internet access.
- The recognition language selector is deliberate. For a mixed Urdu-English sentence, choose the dominant spoken language; the browser may not recognize code-switching accurately.
- Urdu speech synthesis depends on an Urdu voice installed and exposed by the operating system/browser. If none is installed, the app warns and makes a best-effort playback attempt. Install an Urdu (Pakistan) voice in Windows Settings > Time & language > Speech / Language settings where available.
- This is still a browser-native speech implementation. Truly consistent speech recognition and natural Urdu TTS across all devices would require a dedicated cloud speech provider and server-side credentials; that has not been added or represented as working.
- The retrieval knowledge corpus contains English agricultural source text. Urdu question aliases improve retrieval, and the assistant uses Urdu framing for Urdu questions, but the retrieved technical bullet points remain in their source language unless a reviewed Urdu translation is added. This avoids inventing agricultural translations or advice.

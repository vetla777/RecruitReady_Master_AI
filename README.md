# RecruitReady Master AI

A full-stack US IT Recruiter training platform, RAG training knowledge base, interactive practice lab, and AI-powered Recruiter Tutor built with React, TypeScript, Express, Vite, Firebase, and the Google Gemini API.

## Features

- **Structured US IT Recruitment Curriculum**: Guided modules covering US staffing models (W2, 1099, C2C), visa & work authorization compliance (H-1B, OPT, CPT, STEM OPT, I-94, EAD), technical stacks, Boolean search, and candidate screening.
- **RAG Training Knowledge Base**: Automatically indexes bundled documents from `training_docs/` (`PDF`, `DOC`, `DOCX`, `PPT`, `PPTX`) with page/slide citations and runtime uploads.
- **Recruiter Tutor AI**: Streaming SSE chat with context awareness, source citations, PII redaction, and dual Tutor / Recruitment Assistant modes.
- **Interactive Practice Lab & Virtual Call Simulator**: Timed sourcing challenges, mock VMS simulator, capstone workflow, and real-time voice/text screening call practice over WebSockets.
- **PWA & Progress Tracking**: Offline-capable Progressive Web App with local and Firebase Firestore progress sync, trainer cohort views, and certification tracking.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, `vite-plugin-pwa`, Lucide Icons, Firebase Auth & Firestore
- **Backend**: Node.js, Express, WebSockets (`ws`), Multer, `@google/genai`
- **Document Parsing**: `mammoth`, `unpdf`, `jszip`, `word-extractor`

## Run Locally

**Prerequisites:** Node.js `>= 22.18.0`

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and add your Gemini API key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build and run in production:
   ```bash
   npm run build
   npm start
   ```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions on Render, Koyeb, and other Node.js hosting platforms.


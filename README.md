# NeuroAccess | Cognitive & Vision-Accessible Content Adapter

NeuroAccess is an AI-powered full-stack web accessibility platform designed to transform complex, cluttered web pages into clean, readable, multilingual, and audibly accessible content tailored for neurodivergent individuals (ADHD, dyslexia, cognitive fatigue) and visually impaired users.

It combines real-time headless web extraction (**Puppeteer**), AI cognitive simplification, translation, and vision description (**Google Gemini 3.x Flash**), customizable visual typography and contrast themes (**React 18 + Vite + CSS Variables**), localized **English / Hindi / Kannada** UI and Text-to-Speech (**Web Speech Synthesis API**), and persistent accessibility profiles (**MongoDB + Mongoose** with automatic in-memory fallback).

---
## Demonstrations
<img height="250" alt="image" src="https://github.com/user-attachments/assets/8bdfd3bb-e3ec-4412-9e85-7505886b0dd4" />  &nbsp; &nbsp;
<img height="250" alt="Screenshot 2026-12-05 210758" src="https://github.com/user-attachments/assets/b88ec9f9-97ee-4bd3-a298-af82762f78a3" /> <br> <br> <br>
<img height="400" alt="ui_lang_hindi" src="https://github.com/user-attachments/assets/b6e8f54d-553e-4a7d-a220-058bff13ee03" />

---
## Work Flow
<img width="700" alt="diagram_ai_pipeline" src="https://github.com/user-attachments/assets/f1ba5210-c5e1-4e5b-ba81-34820e3937b7" />

---

## Features

- **Multilingual Visual & Audio Accessibility (English / हिन्दी / ಕನ್ನಡ):** Switch the entire interface, adapted article content, AI image captions, and Web Speech Synthesis narration seamlessly between **English (`en-US`)**, **Hindi (`hi-IN`)**, and **Kannada (`kn-IN`)**.
- **AI Content Simplification & Noise Removal:** Automatically strips ads, headers, sidebars, and navigation clutter via Puppeteer and rephrases dense prose into short, active-voice, conversational paragraphs.
- **AI Vision Scene Descriptions:** Generates concise plain-text descriptions for embedded article images so visually impaired users receive full context inline during audio playback.
- **Accessible Reader & Skimmable TTS:** Includes Bold/Italic/Underline text toggles, a YouTube-style skimmable progress slider, chunked sequential playback preventing Chrome's 15-second timeout, and Unicode-aware word-level highlighting across Latin, Devanagari, and Kannada scripts.
- **Customizable Contrast Themes & Typography:** Real-time switching across *Standard*, *Dark*, *High Contrast*, and *Sepia* themes, font size (`14px`–`32px`), line spacing (`1.2`–`2.5`), font family, and speech rate (`0.5x`–`2.0x`).
- **Persistent Profiles:** Saves accessibility preferences and selected language in MongoDB (with graceful in-memory and `localStorage` fallbacks when MongoDB is offline).

---

## Tech Stack

- **Front-End:** React 18, Vite, CSS3 Custom Properties, Axios, Web Speech Synthesis API
- **Back-End:** Node.js, Express.js, Mongoose (MongoDB), Puppeteer, `@google/genai`
- **AI Models:** Google Gemini 3.x Flash fallback chain (`gemini-3.8-flash` → `gemini-3.5-flash-lite` → `gemini-2.5-flash`)

---

## Local Setup & Run Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/Skanda098/neuro-access.git
cd neuro-access
```

### 2. Configure and Start the Back-End (`server/`)
Create `server/.env` (see `server/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/neuroaccess
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_API_KEY_HERE
ALLOWED_ORIGIN=http://localhost:3000
```
Install dependencies and run the server:
```bash
cd server
npm install
npm run dev
```

### 3. Start the Front-End (`client/`)
Open a new terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:3000` in Chrome or Microsoft Edge, select **English**, **हिन्दी**, or **ಕನ್ನಡ**, paste an article URL, and click **Adapt Content**.

---

## API Endpoints

- `GET /api/health` — Returns service health, MongoDB status, and Gemini API configuration status.
- `GET /api/profile` — Fetches the saved user accessibility profile (including `language`).
- `PUT /api/profile` — Updates accessibility settings and language preference.
- `POST /api/adapter/process` — Scrapes, simplifies, and localizes a target URL (`{ url, language }`).
- `POST /api/adapter/translate` — Translates and adapts an already-loaded article into `en`, `hi`, or `kn`.

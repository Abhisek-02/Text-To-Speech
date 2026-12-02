# Text-to-Speech Application (Level 2)

A full-stack web application that converts written text into natural-sounding speech across multiple Indian languages and voices using the Sarvam AI (`bulbul:v3`) Text-to-Speech API. Built with React, Python Flask, and SQLite.

## Features (Level 2)
* **User Authentication:** Account registration and login with secure password hashing.
* **Text Input & Validation:** Live word count and character counter (up to 500 characters).
* **Multi-Language & Voice Support:** Supports English (India), Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, and Bengali with 10 male and female neural voices.
* **In-Browser Audio Playback & Download:** Play, pause, seek, and download generated `.wav` audio files.
* **Speech History & Favorites:** Automatically saves generated audio records per user with options to favorite, download, or delete entries.

---

## Technology Stack
* **Frontend:** React.js (Vite), HTML5, CSS3
* **Backend:** Python, Flask, Flask-CORS
* **Database:** SQLite (`tts_project.db`)
* **TTS Engine:** Sarvam AI SDK (`bulbul:v3`)

---

## Architecture Flow
```text
React Frontend (localhost:5173)
       │  HTTP Request (JSON)
       ▼
Flask Backend API (127.0.0.1:5000)
       │  Sarvam Python SDK
       ▼
Sarvam AI TTS Service (bulbul:v3)
       │  Base64 Audio Response
       ▼
SQLite Database + Generated WAV Storage
       │  Audio URL
       ▼
React Audio Player & Download
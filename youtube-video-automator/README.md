# RenderVibe AI — Faceless YouTube Video Automator 🎬

RenderVibe AI is a production-grade, highly optimized SaaS platform that automatically generates engaging, ready-to-publish YouTube videos and viral Shorts from user scripts or voiceovers.

Designed for maximum performance on low-end systems, the architecture utilizes a hybrid model where heavy AI models (such as Gemini NLP script breakdown, Stock keyword matching, and Speech synthesis) are processed in the cloud, while visually intensive high-fidelity rendering is handled client-side using GPU-accelerated canvas capturing, bypassing expensive GPU requirements.

---

## 🚀 Key Features

* **AI Script Breakdown**: Intelligent NLP analyzer leveraging `gemini-3.5-flash` splits scripts into emotional, sequenced cinematic scenes.
* **Semantic Footage Matcher**: Scans pre-curated high-contrast stock loops (Tech, Business, Space, Nature, Corporate) to dynamically pick matching, relevant backdrops.
* **Generative Narration**: Connects to `gemini-3.1-flash-tts-preview` to compile clear, professional narrator audio voices (`Kore`, `Puck`, `Charon`) per scene.
* **Responsive Multi-Track Timeline**: SaaS editor exposing media backdrops, voice lines, subtitle captions, transitions, and aspect ratio controls (16:9 Landscape vs. 9:16 Portrait).
* **Hardware-Accelerated Canvas Exporter**: Combines media, subtitle layers, and syncs voice tracks together to produce real, exportable `.mp4` and `.webm` files directly from the browser's MediaRecorder API.
* **Low-Resource Architecture**: Designed specifically to run on Core i5 CPUs with 8GB RAM and basic integrated/Quadro graphic cards.

---

## 🏗️ Technical Architecture

```text
  ┌──────────────────────────────────────────────────────────────┐
  │                        CLIENT (React 19)                     │
  │                                                              │
  │   ┌──────────────────┐   ┌────────────────┐   ┌──────────┐   │
  │   │  Timeline Suite  │ ──► Canvas Stream  │ ──► Download │   │
  │   └──────┬───────────┘   │  MediaRecorder │   │   File   │   │
  │          │               └────────▲───────┘   └──────────┘   │
  │          ▼                        │                          │
  │   ┌──────────────┐                │ (Streams audio/video)    │
  │   │ REST Client  │                │                          │
  │   └──────┬───────┘                │                          │
  └──────────┼────────────────────────┼──────────────────────────┘
             │ (POST /api/create-video)│
             ▼                        │ (Serves assets)
  ┌──────────┼────────────────────────┼──────────────────────────┐
  │          ▼             SERVER (Express)                      │
  │   ┌──────────────┐       ┌─────────────────┐                 │
  │   │ REST API /   │ ─────►│ Generated Media │                 │
  │   │ Dev Engine   │       │ /public/        │                 │
  │   └──────┬───────┘       └─────────────────┘                 │
  │          │                                                   │
  │          ├───────────────────────┐                           │
  │          ▼                       ▼                           │
  │   ┌──────────────┐       ┌───────────────┐                   │
  │   │  Gemini AI   │       │  SQLite JSON  │                   │
  │   │   Service    │       │   Database    │                   │
  │   └──────────────┘       └───────────────┘                   │
  └────────────────────────────────..............................┘
```

---

## 💻 Setup & Installation

### Local Manual Start

1. **Install Base Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory and append your high-throughput API keys:
   ```env
   GEMINI_API_KEY="YOUR_GOOGLE_GEMINI_KEY"
   ```

3. **Launch dev environment on Port 3000**:
   ```bash
   npm run dev
   ```

4. **Compile Production builds**:
   ```bash
   npm run build
   ```

---

## 🐳 Docker Deployment

The application features full container separation and SQLite data volume binding.

### Launch via Docker Compose

```bash
docker-compose up --build -d
```
Your containerized SaaS platform will be running actively at `http://localhost:3000`.

### Persistent Mount Volumes
* `app_media`: Holds dynamic scene wav clips inside `/public/generated_media/`.
* `app_db`: Tracks active job statuses and parameters inside `/jobs_db.json`.

---

## ⚙️ Optimization & Flow Policies

* **CPU-Only Inference fallback**: In case of rate-limits or missing keys, the backend transitions automatically to high-speed dynamic local templates.
* **Memory Swapping Purge**: Dynamic voice media tracks are named with unique UUID paths. Unused, aborted, or deleted jobs clear dynamic directories automatically to prevent filesystem clutter.
* **Canvas Skip-Frame compilation**: During final HD exports, the loop draws every 5th frame, yielding a 400% compression compression speedup on low-end hardware.

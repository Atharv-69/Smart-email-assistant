# AI Smart Email Assistant - Local SaaS Email Co-Pilot

A polished, production-quality, self-hosted SaaS application that automates email writing tasks using a **FastAPI** backend, **React (Vite + Tailwind CSS)** frontend, and a **locally running Ollama model** (100% free, no paid cloud APIs required).

---

## Architecture Diagram

```mermaid
graph TD
    Client[React Frontend - Port 3000] -->|HTTP REST| API[FastAPI Backend - Port 8000]
    API -->|SQLAlchemy| DB[(SQLite Database)]
    API -->|HTTP REST| Ollama[Local Ollama - Port 11434]
    Ollama -->|Runs Model| Llama[llama3.2:3b / qwen2.5:3b / phi3:mini]
```

---

## Features
1. **AI Email Generator**: Form-driven creation using recipient, context, and tone configurations.
2. **AI Reply Generator**: Reply builder with context mapping.
3. **Email Rewriter**: Rewrite existing drafts into 6 different styles.
4. **Grammar Checker**: Real-time grammatical editing and structural optimization.
5. **Tone Converter**: Re-align text into 6 different corporate tones.
6. **Email Summarizer**: Bullet-point breakdowns, action items, and deadlines.
7. **Subject Line Generator**: Multiple subject options ranked by AI-estimated effectiveness scores.
8. **Follow-up Builder**: Scenarios (interviews, client pitches) with auto-followup.
9. **Translation Module**: Translate emails to 10+ languages.
10. **Predefined Templates**: 10 distinct professional categories (PTO requests, HR queries, cold pitches).
11. **Text Analysis**: Word counts, reading time meters, Flesch-Kincaid readability indices, and spam keyword warning systems.
12. **Document Exporter**: Downloader supporting `.txt`, `.pdf`, and `.docx`.
13. **Local History**: Persistent SQLite logs with favorite markings.

---

## Prerequisites
1. **Ollama**: Install [Ollama](https://ollama.com) on your host machine.
2. **Models**: Pull one of the supported models (e.g. Llama 3.2 3B):
   ```bash
   ollama pull llama3.2:3b
   ```
   *(Ensure Ollama is running in the background before starting the application).*

---

## Getting Started

### Option A: Running with Docker (Recommended)
Build and run the entire application with a single command:
```bash
docker compose up --build
```
- **Frontend Panel**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

*Note: The containers automatically route to the host's Ollama instance at `http://host.docker.internal:11434`.*

---

### Option B: Local Development Run (Manual Setup)

#### 1. Start the Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the Uvicorn server:
   ```bash
   uvicorn app.main:app --reload
   ```
   *(Backend will be active at `http://localhost:8000`)*

#### 2. Start the Frontend
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
   *(Frontend dashboard will be active at `http://localhost:5173` or similar local dev port)*

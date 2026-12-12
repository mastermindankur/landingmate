# LandingMate

**Land together. Ride together.**

LandingMate is a mobile-first airport cab-sharing discovery and coordination platform. It connects passengers arriving at the same airport around the same time who are heading toward compatible destinations so they can form a shared ride group and split the cab fare.

> **Disclaimer:** LandingMate connects passengers for peer-to-peer ride coordination. It does not operate taxis, dispatch drivers, guarantee cab availability, or process fare payments.

---

## Repository Structure

```text
landingmate/
├── frontend/     # Next.js (App Router) + TypeScript + Tailwind CSS
├── backend/      # Python FastAPI + SQLAlchemy 2.0 + Alembic
├── docs/         # Architecture, setup, and phase documentation
├── scripts/      # Local dev helper scripts
├── .gitignore
└── README.md
```

## Quick Start (Local Development)

### 1. Backend (FastAPI + SQLite)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Health check: `GET http://localhost:8000/api/v1/health`  
OpenAPI docs: `http://localhost:8000/docs`

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### 3. Running Tests

```bash
# Backend
cd backend
source .venv/bin/activate
pytest

# Frontend
cd frontend
npm run lint
npm run build
```

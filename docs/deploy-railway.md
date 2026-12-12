# Deploying LandingMate on Railway.app

Deploy **PostgreSQL + FastAPI (`backend`) + Next.js (`frontend`)** in one Railway project directly from GitHub.

---

## Step 1: Create Project & Add PostgreSQL
1. In [railway.app](https://railway.app/), click **New Project → Deploy from GitHub repo** (`mastermindankur/landingmate`).
2. Inside the project canvas, click **+ Create → Database → Add PostgreSQL**.

## Step 2: Configure `backend` Service
1. Click **+ Create → GitHub Repo** (`mastermindankur/landingmate`), name it `backend`.
2. **Settings → Root Directory:** `/backend` (Railway automatically detects `backend/Dockerfile`).
3. **Variables:**
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `APP_ENV` = `production`
   - `JWT_SECRET_KEY` = *(generate with `python3 -c "import secrets; print(secrets.token_urlsafe(48))"`)*
   - `COOKIE_SECURE` = `true`
   - `PORT` = `8000`
   - `LOG_LEVEL` = `INFO`
4. Keep `backend` private (no public domain needed unless you want `/docs` public).

## Step 3: Configure `frontend` Service
1. Click **+ Create → GitHub Repo** (`mastermindankur/landingmate`), name it `frontend`.
2. **Settings → Root Directory:** `/frontend` (Railway automatically detects `frontend/Dockerfile`).
3. **Variables:**
   - `NEXT_PUBLIC_API_BASE_URL` = `/api/v1`
   - `BACKEND_INTERNAL_URL` = `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8000`
4. **Settings → Networking → Generate Domain** to get your public `https://...up.railway.app` URL.

## Step 4: Verify Live Deployment
- `https://<your-railway-domain>/api/v1/health` → `{"status":"ok","database":"connected","environment":"production","version":"0.1.0"}`
- `https://<your-railway-domain>/` → LandingMate homepage with `API Online (connected)`.

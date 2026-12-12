# Deploying LandingMate on Northflank Free Tier (2 Services + 1 PostgreSQL DB)

Northflank's free tier fits LandingMate natively without Caddy or `docker-compose.prod.yml`:
- **1 PostgreSQL Addon** (managed Postgres with `POSTGRES_URI`)
- **Service 1 (`backend`):** Built from `backend/Dockerfile`
- **Service 2 (`frontend`):** Built from `frontend/Dockerfile` (with built-in `/api/v1/*` proxy to `backend`, so HTTPS + `HttpOnly` auth cookies work on one origin with zero CORS issues)

---

## Step 1: Push Your Code to GitHub
Push the `landingmate` repository to GitHub (make sure `.env` and `.env.prod` are not committed—`.gitignore` already excludes them).

## Step 2: Create a Project & PostgreSQL Addon on Northflank
1. Create a new **Project** in Northflank (choose a region close to India, e.g. Singapore/Asia or Europe).
2. Inside the project, go to **Addons → Create Addon → PostgreSQL** (Free Sandbox plan), name it `landingmate-db`.
3. Create a **Secret Group** (e.g., `landingmate-secrets`):
   - Link `landingmate-db` so Northflank injects `POSTGRES_URI` automatically (our backend automatically normalizes `POSTGRES_URI` to `postgresql+psycopg://...`).
   - Add these variables to the Secret Group:
     - `APP_ENV` = `production`
     - `JWT_SECRET_KEY` = *(generate with `python3 -c "import secrets; print(secrets.token_urlsafe(48))"`)*
     - `COOKIE_SECURE` = `true`
     - `LOG_LEVEL` = `INFO`

## Step 3: Deploy Service 1 — `backend` (FastAPI)
1. **Services → Create Service → Combined Service** (Git repo).
2. Name: `backend`.
3. **Repository:** Select your GitHub repo.
4. **Build Options:**
   - Build Type: **Dockerfile**
   - Dockerfile path: `/backend/Dockerfile`
   - Build context: `/backend`
5. **Networking / Ports:**
   - Port: `8000` (HTTP). You can keep it **private** (internal only) or public if you want `/docs` accessible.
6. **Environment:** Link `landingmate-secrets` Secret Group.
7. Click **Create Service**. On startup, it automatically runs `alembic upgrade head` and seeds `DEL`, `BOM`, `HYD`, and `BLR`.

## Step 4: Deploy Service 2 — `frontend` (Next.js)
1. **Services → Create Service → Combined Service** (Git repo).
2. Name: `frontend`.
3. **Repository:** Select your GitHub repo.
4. **Build Options:**
   - Build Type: **Dockerfile**
   - Dockerfile path: `/frontend/Dockerfile`
   - Build context: `/frontend`
   - Build Argument: `NEXT_PUBLIC_API_BASE_URL=/api/v1`
5. **Runtime Environment Variable:**
   - `BACKEND_INTERNAL_URL` = `http://backend:8000` *(Northflank's internal service DNS name for your `backend` service on port `8000`; or use the backend's public `https://...` URL if you made it public)*.
6. **Networking / Ports:**
   - Port: `3000` (HTTP), **Publicly accessible** (`https://...` automatic TLS).
7. Click **Create Service**.

## Step 5: Verify Live Deployment
Open your Northflank `frontend` URL:
- `https://<your-frontend-url>/api/v1/health` → should return `{"status":"ok","database":"connected","environment":"production","version":"0.1.0"}`
- `https://<your-frontend-url>/` → LandingMate homepage with `API Online (connected)`.

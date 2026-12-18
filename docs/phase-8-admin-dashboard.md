# Phase 8 — Admin Dashboard

## What Was Built
- **Admin Bootstrap (`ADMIN_EMAILS`):** Any email listed in `ADMIN_EMAILS` (e.g. `["mastermindankur@gmail.com"]`) is automatically granted `role = "admin"` on registration or login.
- **RBAC Admin APIs (`backend/app/modules/admin/router.py`):**
  - `GET /api/v1/admin/stats`: Total users, sign-ups today (IST), active arrivals, matched arrivals, airports, and localities.
  - `GET /api/v1/admin/users` and `PATCH /api/v1/admin/users/{id}/suspend`.
  - `GET /api/v1/admin/travel-requests`.
- **Frontend `/admin` (`frontend/src/app/admin/page.tsx`):** KPI cards, Users moderation table, and Posted Arrivals table.

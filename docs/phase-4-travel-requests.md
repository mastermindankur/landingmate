# Phase 4 — Travel Requests

## What Was Built
- **Database Model & Migration (`backend/app/modules/trips/models.py`):**
  - `travel_requests` table storing airport, locality, airline/flight number, arrival date/time, `arrival_datetime_utc`, passenger/luggage counts, max wait window, and status.
  - Alembic migration `ae80d1e48a8d_create_travel_requests.py`.
- **REST APIs (`backend/app/modules/trips/router.py`):**
  - `POST /api/v1/travel-requests` (auto-resolves arrival time from `LocalDirectoryFlightProvider` when omitted).
  - `GET /api/v1/travel-requests/mine`
  - `PATCH /api/v1/travel-requests/{id}`
  - `DELETE /api/v1/travel-requests/{id}`
- **Frontend `/ride/new` (`frontend/src/app/ride/new/page.tsx`):**
  - Intuitive 4-step entry: Date of travel, Destination city (Airport), Flight details (with auto-fill arrival time), and Destination location (one-tap popular chips + search), plus Your Posted Arrivals list.

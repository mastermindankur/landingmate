# Phase 5 — Matching Engine

## What Was Built
- **Deterministic Matching Engine (`backend/app/modules/matching/engine.py`):**
  - Hard filters: same airport, active status, non-self, arrival window overlap (`min(wait_A, wait_B)`), standard 4-seat Uber/Ola capacity (`<= 4` passengers, `<= 4` luggage bags), and destination compatibility (same locality, same corridor cluster, or configured `ClusterCompatibility`).
  - Transparent scoring (`50%` destination + `35%` time proximity + `15%` seat fit) with human-readable match reasons.
- **API (`backend/app/modules/matching/router.py`):**
  - `GET /api/v1/matches?travel_request_id=...` (rate-limited, ownership-checked, privacy-safe — never exposes email, full name, flight number, or phone number).
- **Frontend `/matches` (`frontend/src/app/matches/page.tsx`):**
  - Shows arrival summary, ranked co-traveller cards, compatibility score badges, and match reason pills.
  - Wired `/ride/new` to redirect directly to `/matches?travel_request_id=...` after posting an arrival.

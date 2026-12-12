# Phase 6 — Ride Groups & One-Tap WhatsApp Connect

## What Was Built
- **Database Models & Migration (`backend/app/modules/groups/models.py`):**
  - `ride_groups`, `group_members`, and `join_requests` tables.
  - Alembic migration `5d71b2da1ed3_create_ride_groups_group_members_and_.py`.
- **APIs (`backend/app/modules/groups/router.py`):**
  - `POST /api/v1/ride-groups`, `GET /api/v1/ride-groups/mine`, `GET /api/v1/ride-groups/{id}`.
  - `POST /api/v1/ride-groups/{id}/join-requests`, `GET /api/v1/ride-groups/{id}/join-requests`, `POST /api/v1/join-requests/{id}/respond`, `POST /api/v1/ride-groups/{id}/leave`.
  - **Privacy-Safe WhatsApp Deep Links:** `https://wa.me/<digits>?text=...` is generated and returned **only** to accepted members of the same group for co-travellers who opted in (`share_whatsapp_with_group = true`).
  - Enhanced `GET /api/v1/matches` to also return compatible `open_groups`.
- **Frontend (`frontend/src/app/`):**
  - Updated `/matches` with **Start a Cab Group** and **Open Cab Groups Heading Your Way (Request to Join)**.
  - Built `/groups/[id]` with member list, one-tap green **Connect on WhatsApp** buttons, host **Accept/Reject** controls, and **Leave/Cancel** group.

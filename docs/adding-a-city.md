# Adding a New City to LandingMate

City, airport, zone, area, compatibility, and sample flight data are stored as standard JSON files—no Python code changes are required to launch a new city.

## Directory Layout

```text
backend/app/modules/geo/data/
├── airlines.json          # Shared airline directory
└── cities/
    ├── blr.json           # Bengaluru (BLR)
    ├── bom.json           # Mumbai (BOM)
    ├── del.json           # Delhi NCR (DEL)
    └── hyd.json           # Hyderabad (HYD)
```

## Steps to Add a New City (e.g. Chennai `MAA` or London `LHR`)

1. Copy `backend/app/modules/geo/data/cities/hyd.json` to `maa.json` (lowercase IATA code).
2. Update:
   - `airport`: `iata_code`, `name`, `city`, `country_code`, `timezone` (e.g. `Asia/Kolkata` or `Europe/London`), `currency_code`, `latitude`, `longitude`.
   - `zones`: Array of top-level direction/corridor zones (`slug`, `name`, `areas[]` with `name`, `is_popular`, `latitude`, `longitude`).
   - `compatibility`: Optional adjacent zone pairs (`zone_a`, `zone_b`, `score` 1–100, `bidirectional`).
   - `sample_flights`: Optional common arrivals (`airline_code`, `flight_number`, `origin_iata`, `arrival_time` in 24h `HH:MM`).
3. Restart the FastAPI backend—`seed_pilot_data()` validates every `cities/*.json` file with Pydantic (`CitySeedSchema`) and seeds it idempotently on startup.

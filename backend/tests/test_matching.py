from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app
from app.modules.geo.seed import seed_hyd_data


def _make_client() -> TestClient:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestingSessionLocal() as db:
        seed_hyd_data(db)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def _register_and_post(
    client: TestClient,
    email: str,
    first_name: str,
    airport_id: str,
    locality_id: str,
    arrival_time: str,
    passengers: int = 1,
    luggage: int = 1,
    wait: int = 45,
) -> dict:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123",
            "first_name": first_name,
            "whatsapp_number": "+919876543210",
        },
    )
    assert reg.status_code == 201
    resp = client.post(
        "/api/v1/travel-requests",
        json={
            "airport_id": airport_id,
            "locality_id": locality_id,
            "arrival_date": "2026-12-15",
            "arrival_time": arrival_time,
            "passenger_count": passengers,
            "luggage_count": luggage,
            "max_wait_minutes": wait,
        },
    )
    assert resp.status_code == 201
    return resp.json()


def test_matching_engine_ranking_filters_and_privacy() -> None:
    """Verify matching ranks exact/corridor matches, filters incompatible ones, and hides PII."""
    client = _make_client()
    try:
        hyd = next(
            a for a in client.get("/api/v1/airports").json() if a["iata_code"] == "HYD"
        )
        locs = {
            loc["name"]: loc["id"]
            for loc in client.get(f"/api/v1/airports/{hyd['id']}/localities").json()
        }

        # User B: Same cluster (HITEC City), 15 min apart -> should match
        _register_and_post(
            client,
            "b@example.com",
            "Rohan",
            hyd["id"],
            locs["HITEC City"],
            "10:15:00",
        )
        # User C: Same destination (Gachibowli), 10 min apart -> should rank #1
        _register_and_post(
            client,
            "c@example.com",
            "Meera",
            hyd["id"],
            locs["Gachibowli"],
            "10:10:00",
        )
        # User D: Incompatible direction (Uppal) -> should NOT match
        _register_and_post(
            client,
            "d@example.com",
            "Vikram",
            hyd["id"],
            locs["Uppal"],
            "10:05:00",
        )
        # User E: Outside time window (12:00) -> should NOT match
        _register_and_post(
            client,
            "e@example.com",
            "Neha",
            hyd["id"],
            locs["Gachibowli"],
            "12:00:00",
        )
        # User F: Too many passengers (4 + 1 > 4) -> should NOT match
        _register_and_post(
            client,
            "f@example.com",
            "Karan",
            hyd["id"],
            locs["Gachibowli"],
            "10:05:00",
            passengers=4,
        )

        # User A: Gachibowli at 10:00
        req_a = _register_and_post(
            client,
            "a@example.com",
            "Aarav",
            hyd["id"],
            locs["Gachibowli"],
            "10:00:00",
        )

        match_resp = client.get(
            "/api/v1/matches",
            params={"travel_request_id": req_a["id"]},
        )
        assert match_resp.status_code == 200
        payload = match_resp.json()
        matches = payload["matches"]

        assert len(matches) == 2
        assert matches[0]["display_name"] == "Meera"
        assert matches[1]["display_name"] == "Rohan"
        assert matches[0]["compatibility_score"] > matches[1]["compatibility_score"]

        # Privacy check: never expose email or flight_number in /matches; provide wa.me link when opted in
        for m in matches:
            assert "email" not in m
            assert "whatsapp_number" not in m
            assert "flight_number" not in m
            assert m["whatsapp_url"].startswith("https://wa.me/919876543210?text=")
    finally:
        app.dependency_overrides.clear()


def test_matching_blocks_far_apart_areas_in_big_cities() -> None:
    """Verify areas > 12 km apart (e.g. Indirapuram vs Faridabad) do not match."""
    client = _make_client()
    try:
        del_ap = next(
            a for a in client.get("/api/v1/airports").json() if a["iata_code"] == "DEL"
        )
        locs = {
            loc["name"]: loc["id"]
            for loc in client.get(f"/api/v1/airports/{del_ap['id']}/localities").json()
        }

        _register_and_post(
            client,
            "faridabad@example.com",
            "Farid",
            del_ap["id"],
            locs["Faridabad (NIT / Sec 15)"],
            "10:05:00",
        )
        req_indirapuram = _register_and_post(
            client,
            "indirapuram@example.com",
            "Indira",
            del_ap["id"],
            locs["Indirapuram"],
            "10:00:00",
        )

        match_resp = client.get(
            "/api/v1/matches",
            params={"travel_request_id": req_indirapuram["id"]},
        )
        assert match_resp.status_code == 200
        assert match_resp.json()["matches"] == []
    finally:
        app.dependency_overrides.clear()

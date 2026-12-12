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


def test_travel_request_crud_and_flight_time_autoresolve() -> None:
    """Verify creating (with flight auto-resolve), listing, editing, and cancelling travel requests."""
    client = _make_client()
    try:
        # Register user
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "email": "priya@example.com",
                "password": "StrongPassword123",
                "first_name": "Priya",
                "whatsapp_number": "+919876543211",
            },
        )
        assert reg.status_code == 201

        hyd = next(
            a for a in client.get("/api/v1/airports").json() if a["iata_code"] == "HYD"
        )
        locs = client.get(f"/api/v1/airports/{hyd['id']}/localities").json()
        gachibowli = next(l for l in locs if l["name"] == "Gachibowli")
        hitec = next(l for l in locs if l["name"] == "HITEC City")

        # 1. Create request with known flight (6E 532) and no explicit arrival_time -> auto-resolved to 10:15
        create_resp = client.post(
            "/api/v1/travel-requests",
            json={
                "airport_id": hyd["id"],
                "locality_id": gachibowli["id"],
                "arrival_date": "2026-12-15",
                "airline_code": "6E",
                "flight_number": "6E-532",
            },
        )
        assert create_resp.status_code == 201
        created = create_resp.json()
        assert created["arrival_time"].startswith("10:15")
        assert created["locality_name"] == "Gachibowli"
        assert created["flight_number"] == "532"
        assert created["status"] == "active"

        # 2. List mine
        mine_resp = client.get("/api/v1/travel-requests/mine")
        assert mine_resp.status_code == 200
        assert len(mine_resp.json()) == 1

        # 3. Edit locality & passenger count
        patch_resp = client.patch(
            f"/api/v1/travel-requests/{created['id']}",
            json={"locality_id": hitec["id"], "passenger_count": 2},
        )
        assert patch_resp.status_code == 200
        assert patch_resp.json()["locality_name"] == "HITEC City"
        assert patch_resp.json()["passenger_count"] == 2

        # 3.5 Mark as matched & reopen
        matched_resp = client.post(f"/api/v1/travel-requests/{created['id']}/mark-matched")
        assert matched_resp.status_code == 200
        assert matched_resp.json()["status"] == "matched"

        reopen_resp = client.post(f"/api/v1/travel-requests/{created['id']}/reopen")
        assert reopen_resp.status_code == 200
        assert reopen_resp.json()["status"] == "active"

        # 4. Cancel request
        del_resp = client.delete(f"/api/v1/travel-requests/{created['id']}")
        assert del_resp.status_code == 200
        mine_after = client.get("/api/v1/travel-requests/mine").json()
        assert mine_after[0]["status"] == "cancelled"
    finally:
        app.dependency_overrides.clear()

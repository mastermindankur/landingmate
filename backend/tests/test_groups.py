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


def test_ride_group_join_accept_and_whatsapp_link_privacy() -> None:
    """Verify group creation, join request, host acceptance, and group-only WhatsApp links."""
    client = _make_client()
    try:
        hyd = next(
            a for a in client.get("/api/v1/airports").json() if a["iata_code"] == "HYD"
        )
        locs = {
            loc["name"]: loc["id"]
            for loc in client.get(f"/api/v1/airports/{hyd['id']}/localities").json()
        }

        # 1. Host (Aarav) registers with WhatsApp opt-in and posts arrival
        client.post(
            "/api/v1/auth/register",
            json={
                "email": "host@example.com",
                "password": "StrongPassword123",
                "first_name": "Aarav",
                "whatsapp_number": "+919876543210",
                "share_whatsapp_with_group": True,
            },
        )
        req_host = client.post(
            "/api/v1/travel-requests",
            json={
                "airport_id": hyd["id"],
                "locality_id": locs["Gachibowli"],
                "arrival_date": "2026-12-15",
                "arrival_time": "10:00:00",
            },
        ).json()

        # Host creates a ride group
        grp_resp = client.post(
            "/api/v1/ride-groups",
            json={"travel_request_id": req_host["id"]},
        )
        assert grp_resp.status_code == 201
        group_id = grp_resp.json()["id"]

        # 2. Joiner (Meera) registers and posts compatible arrival
        client.post(
            "/api/v1/auth/register",
            json={
                "email": "meera@example.com",
                "password": "StrongPassword123",
                "first_name": "Meera",
                "whatsapp_number": "+919876500001",
                "share_whatsapp_with_group": True,
            },
        )
        req_meera = client.post(
            "/api/v1/travel-requests",
            json={
                "airport_id": hyd["id"],
                "locality_id": locs["HITEC City"],
                "arrival_date": "2026-12-15",
                "arrival_time": "10:20:00",
            },
        ).json()

        # Meera sees the open group in /matches
        matches = client.get(
            "/api/v1/matches", params={"travel_request_id": req_meera["id"]}
        ).json()
        assert len(matches["open_groups"]) == 1
        assert matches["open_groups"][0]["id"] == group_id

        # Before acceptance, Meera CANNOT see members or WhatsApp links
        pre_grp = client.get(f"/api/v1/ride-groups/{group_id}").json()
        assert pre_grp["is_member"] is False
        assert pre_grp["members"] == []

        # Meera requests to join
        jr_resp = client.post(
            f"/api/v1/ride-groups/{group_id}/join-requests",
            json={"travel_request_id": req_meera["id"], "message": "Heading to HITEC"},
        )
        assert jr_resp.status_code == 201
        jr_id = jr_resp.json()["id"]

        # 3. Host logs back in and accepts Meera
        client.post(
            "/api/v1/auth/login",
            json={"email": "host@example.com", "password": "StrongPassword123"},
        )
        accept_resp = client.post(
            f"/api/v1/join-requests/{jr_id}/respond",
            json={"action": "accept"},
        )
        assert accept_resp.status_code == 200
        assert accept_resp.json()["status"] == "accepted"

        # Host now sees Meera's WhatsApp deep link
        host_view = client.get(f"/api/v1/ride-groups/{group_id}").json()
        assert host_view["current_passengers"] == 2
        meera_member = next(
            m for m in host_view["members"] if m["display_name"] == "Meera"
        )
        assert meera_member["whatsapp_url"].startswith("https://wa.me/919876500001")

        # Meera logs back in and sees Host's WhatsApp deep link
        client.post(
            "/api/v1/auth/login",
            json={"email": "meera@example.com", "password": "StrongPassword123"},
        )
        meera_view = client.get(f"/api/v1/ride-groups/{group_id}").json()
        assert meera_view["is_member"] is True
        host_member = next(
            m for m in meera_view["members"] if m["display_name"] == "Aarav"
        )
        assert host_member["whatsapp_url"].startswith("https://wa.me/919876543210")

        # Meera leaves group
        assert client.post(f"/api/v1/ride-groups/{group_id}/leave").status_code == 200
    finally:
        app.dependency_overrides.clear()

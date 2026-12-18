from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import get_settings
from app.core.database import Base, get_db
from app.main import app
from app.modules.geo.seed import seed_pilot_data


def _make_client() -> TestClient:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestingSessionLocal() as db:
        seed_pilot_data(db)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_admin_rbac_stats_and_user_suspension(monkeypatch) -> None:
    """Verify RBAC blocks non-admins and allows admins to view stats and suspend users."""
    settings = get_settings()
    monkeypatch.setattr(settings, "admin_emails", ["boss@landingmate.in"])
    client = _make_client()
    try:
        # 1. Regular user cannot access /admin/stats
        reg_user = client.post(
            "/api/v1/auth/register",
            json={
                "email": "user1@example.com",
                "password": "StrongPassword123",
                "first_name": "Riya",
                "whatsapp_number": "+919876543210",
            },
        )
        assert reg_user.status_code == 201
        user_id = reg_user.json()["user"]["id"]
        assert client.get("/api/v1/admin/stats").status_code == 403

        # 2. Admin user (matching ADMIN_EMAILS) gets role=admin
        reg_admin = client.post(
            "/api/v1/auth/register",
            json={
                "email": "boss@landingmate.in",
                "password": "StrongPassword123",
                "first_name": "Ankur",
                "whatsapp_number": "+919876500000",
            },
        )
        assert reg_admin.status_code == 201
        assert reg_admin.json()["user"]["role"] == "admin"

        # 3. Admin stats reflect both users signed up today (IST)
        stats_resp = client.get("/api/v1/admin/stats")
        assert stats_resp.status_code == 200
        stats = stats_resp.json()
        assert stats["total_users"] == 2
        assert stats["signed_up_today_ist"] == 2
        assert stats["total_airports"] == 4

        # 4. Admin lists users & suspends user1
        users = client.get("/api/v1/admin/users").json()
        assert len(users) == 2

        susp = client.patch(
            f"/api/v1/admin/users/{user_id}/suspend",
            json={"is_suspended": True},
        )
        assert susp.status_code == 200
        assert susp.json()["is_suspended"] is True

        # Suspended user cannot log in
        login_blocked = client.post(
            "/api/v1/auth/login",
            json={"email": "user1@example.com", "password": "StrongPassword123"},
        )
        assert login_blocked.status_code == 403
    finally:
        app.dependency_overrides.clear()

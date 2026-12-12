from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app


def _make_test_client() -> TestClient:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_register_login_profile_and_delete_flow() -> None:
    """Verify full user lifecycle: register, duplicate rejection, login, profile update, delete."""
    client = _make_test_client()
    try:
        # 1. Unauthenticated /users/me returns 401
        assert client.get("/api/v1/users/me").status_code == 401

        # 2. Register user
        reg_resp = client.post(
            "/api/v1/auth/register",
            json={
                "email": "Aarav@Example.com",
                "password": "StrongPassword123",
                "first_name": "Aarav",
                "last_name": "Sharma",
                "whatsapp_number": "+91 98765 43210",
                "share_whatsapp_with_group": True,
            },
        )
        assert reg_resp.status_code == 201
        data = reg_resp.json()
        assert data["user"]["email"] == "aarav@example.com"
        assert data["user"]["display_name"] == "Aarav"
        assert data["user"]["whatsapp_number"] == "+919876543210"
        assert data["user"]["share_whatsapp_with_group"] is True
        assert "password_hash" not in data["user"]

        # 3. Duplicate registration fails with 409
        dup_resp = client.post(
            "/api/v1/auth/register",
            json={
                "email": "aarav@example.com",
                "password": "StrongPassword123",
                "first_name": "Aarav",
                "whatsapp_number": "+919876543210",
            },
        )
        assert dup_resp.status_code == 409

        # 4. Authenticated /users/me succeeds
        me_resp = client.get("/api/v1/users/me")
        assert me_resp.status_code == 200
        assert me_resp.json()["first_name"] == "Aarav"

        # 5. Update profile with WhatsApp opt-in
        patch_resp = client.patch(
            "/api/v1/users/me",
            json={
                "display_name": "Aarav S.",
                "whatsapp_number": "+91 98765 43210",
                "share_whatsapp_with_group": True,
                "default_luggage_count": 2,
            },
        )
        assert patch_resp.status_code == 200
        updated = patch_resp.json()
        assert updated["whatsapp_number"] == "+919876543210"
        assert updated["share_whatsapp_with_group"] is True
        assert updated["default_luggage_count"] == 2

        # 6. Logout clears session
        assert client.post("/api/v1/auth/logout").status_code == 200
        assert client.get("/api/v1/users/me").status_code == 401

        # 7. Wrong password fails with 401
        bad_login = client.post(
            "/api/v1/auth/login",
            json={"email": "aarav@example.com", "password": "WrongPassword"},
        )
        assert bad_login.status_code == 401

        # 8. Valid login succeeds
        good_login = client.post(
            "/api/v1/auth/login",
            json={"email": "aarav@example.com", "password": "StrongPassword123"},
        )
        assert good_login.status_code == 200

        # 9. Delete account anonymizes PII and revokes access
        del_resp = client.delete("/api/v1/users/me")
        assert del_resp.status_code == 200
        assert client.get("/api/v1/users/me").status_code == 401
        relogin = client.post(
            "/api/v1/auth/login",
            json={"email": "aarav@example.com", "password": "StrongPassword123"},
        )
        assert relogin.status_code == 401
    finally:
        app.dependency_overrides.clear()

from uuid import UUID

import jwt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.rate_limit import limiter
from app.core.security import (
    REFRESH_COOKIE_NAME,
    clear_auth_cookies,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    set_auth_cookies,
    verify_password,
)
from app.modules.auth.schemas import AuthResponse, LoginRequest, RegisterRequest
from app.modules.users.models import AuthIdentity, User
from app.modules.users.schemas import UserProfileResponse

router = APIRouter(prefix="/auth", tags=["auth"])


def _issue_session(response: Response, user: User, message: str) -> AuthResponse:
    access_token = create_access_token(user.id, user.role)
    refresh_token = create_refresh_token(user.id, user.role)
    set_auth_cookies(response, access_token, refresh_token)
    return AuthResponse(
        message=message,
        user=UserProfileResponse.model_validate(user),
    )


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
@limiter.limit("10/minute")
def register(
    request: Request,
    payload: RegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    """Create a new user account with Argon2id password hashing and set auth cookies."""
    normalized_email = payload.email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    display_name = (payload.display_name or payload.first_name).strip()
    admin_set = {e.strip().lower() for e in get_settings().admin_emails}
    user = User(
        email=normalized_email,
        password_hash=hash_password(payload.password),
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip() if payload.last_name else None,
        display_name=display_name,
        whatsapp_number=payload.whatsapp_number,
        share_whatsapp_with_group=payload.share_whatsapp_with_group,
        role="admin" if normalized_email in admin_set else "user",
    )
    db.add(user)
    db.flush()

    identity = AuthIdentity(
        user_id=user.id,
        provider="email_password",
        identifier=normalized_email,
    )
    db.add(identity)
    db.commit()
    db.refresh(user)

    return _issue_session(response, user, "Account created successfully.")


@router.post("/login", response_model=AuthResponse, summary="Log in with email and password")
@limiter.limit("15/minute")
def login(
    request: Request,
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    """Authenticate credentials and issue HttpOnly session cookies."""
    normalized_email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == normalized_email))
    if not user or user.deleted_at is not None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive.",
        )
    if user.is_suspended:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is suspended.",
        )

    admin_set = {e.strip().lower() for e in get_settings().admin_emails}
    if normalized_email in admin_set and user.role != "admin":
        user.role = "admin"
        db.add(user)
        db.commit()
        db.refresh(user)

    return _issue_session(response, user, "Logged in successfully.")


@router.post("/refresh", response_model=AuthResponse, summary="Refresh access token")
def refresh_session(
    response: Response,
    refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    db: Session = Depends(get_db),
) -> AuthResponse:
    """Rotate access and refresh tokens using a valid refresh cookie."""
    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing.",
        )

    try:
        payload = decode_token(refresh_token)
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        ) from exc

    if payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type.",
        )

    try:
        user_id = UUID(payload["sub"])
    except (KeyError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token subject.",
        ) from exc

    user = db.get(User, user_id)
    if not user or not user.is_active or user.is_suspended or user.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account unavailable.",
        )

    return _issue_session(response, user, "Session refreshed.")


@router.post("/logout", summary="Log out and clear session cookies")
def logout(response: Response) -> dict[str, str]:
    """Clear authentication cookies."""
    clear_auth_cookies(response)
    return {"message": "Logged out successfully."}

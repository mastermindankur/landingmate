from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import clear_auth_cookies, hash_password
from app.modules.auth.dependencies import get_current_user
from app.modules.users.models import User
from app.modules.users.schemas import UserProfileResponse, UserProfileUpdate

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserProfileResponse, summary="Get current user profile")
def get_me(current_user: User = Depends(get_current_user)) -> UserProfileResponse:
    """Return the authenticated user's profile and preferences."""
    return UserProfileResponse.model_validate(current_user)


@router.patch("/me", response_model=UserProfileResponse, summary="Update current user profile")
def update_me(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserProfileResponse:
    """Update profile fields, travel defaults, and WhatsApp sharing preference."""
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(current_user, field, value)

    if current_user.share_whatsapp_with_group and not current_user.whatsapp_number:
        current_user.share_whatsapp_with_group = False

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return UserProfileResponse.model_validate(current_user)


@router.delete(
    "/me",
    status_code=status.HTTP_200_OK,
    summary="Delete and anonymize current user account",
)
def delete_me(
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Anonymize PII, deactivate account, and clear authentication cookies."""
    anon_suffix = uuid4().hex[:12]
    current_user.email = f"deleted-{anon_suffix}@deleted.landingmate.local"
    current_user.password_hash = hash_password(uuid4().hex)
    current_user.first_name = "Deleted"
    current_user.last_name = None
    current_user.display_name = "Deleted User"
    current_user.whatsapp_number = None
    current_user.share_whatsapp_with_group = False
    current_user.is_active = False
    current_user.deleted_at = datetime.now(timezone.utc)

    db.add(current_user)
    db.commit()
    clear_auth_cookies(response)
    return {"message": "Account deleted successfully."}

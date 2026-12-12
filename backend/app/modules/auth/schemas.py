import re
from pydantic import BaseModel, EmailStr, Field, field_validator

from app.modules.users.schemas import E164_REGEX, UserProfileResponse


class RegisterRequest(BaseModel):
    """Payload for new user registration."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str | None = Field(default=None, max_length=80)
    display_name: str | None = Field(default=None, max_length=80)
    whatsapp_number: str = Field(min_length=8, max_length=20)
    share_whatsapp_with_group: bool = True
    accepted_terms: bool = True

    @field_validator("accepted_terms")
    @classmethod
    def validate_accepted_terms(cls, value: bool) -> bool:
        if not value:
            raise ValueError(
                "You must accept the Terms & Conditions, Privacy Policy, and Disclaimer."
            )
        return value

    @field_validator("whatsapp_number")
    @classmethod
    def validate_whatsapp_number(cls, value: str) -> str:
        cleaned = re.sub(r"[\s\-()]", "", value.strip())
        if not E164_REGEX.match(cleaned):
            raise ValueError(
                "WhatsApp number must include country code in E.164 format (e.g. +919876543210)."
            )
        return cleaned


class LoginRequest(BaseModel):
    """Payload for email/password login."""

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class AuthResponse(BaseModel):
    """Response returned on successful login, registration, or token refresh."""

    message: str
    user: UserProfileResponse

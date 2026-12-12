import re
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

E164_REGEX = re.compile(r"^\+[1-9]\d{7,14}$")


class UserProfileResponse(BaseModel):
    """Private profile response returned only to the authenticated user."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    first_name: str
    last_name: str | None
    display_name: str
    whatsapp_number: str | None
    share_whatsapp_with_group: bool
    role: str
    default_luggage_count: int
    created_at: datetime


class UserProfileUpdate(BaseModel):
    """Fields a user can update on their own profile."""

    first_name: str | None = Field(default=None, min_length=1, max_length=80)
    last_name: str | None = Field(default=None, max_length=80)
    display_name: str | None = Field(default=None, min_length=1, max_length=80)
    whatsapp_number: str | None = Field(default=None, max_length=20)
    share_whatsapp_with_group: bool | None = None
    default_luggage_count: int | None = Field(default=None, ge=0, le=6)

    @field_validator("whatsapp_number")
    @classmethod
    def validate_whatsapp_number(cls, value: str | None) -> str | None:
        if value is None or value.strip() == "":
            return None
        cleaned = re.sub(r"[\s\-()]", "", value.strip())
        if not E164_REGEX.match(cleaned):
            raise ValueError(
                "WhatsApp number must include country code in E.164 format (e.g. +919876543210)."
            )
        return cleaned

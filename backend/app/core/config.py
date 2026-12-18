from functools import lru_cache
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    app_name: str = "LandingMate API"
    app_env: str = "development"
    app_version: str = "0.1.0"
    database_url: str = "sqlite:///./landingmate.db"
    postgres_uri: str | None = None
    cors_origins: list[str] = ["http://localhost:3000"]
    admin_emails: list[str] = []
    log_level: str = "INFO"

    jwt_secret_key: str = "dev-only-landingmate-secret-key-change-before-prod-2026"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    cookie_secure: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    @model_validator(mode="after")
    def normalize_database_url(self) -> "Settings":
        """Use POSTGRES_URI if DATABASE_URL is default, and normalize to psycopg driver."""
        url = self.database_url
        if url == "sqlite:///./landingmate.db" and self.postgres_uri:
            url = self.postgres_uri
        if url.startswith("postgres://"):
            url = "postgresql+psycopg://" + url[len("postgres://") :]
        elif url.startswith("postgresql://"):
            url = "postgresql+psycopg://" + url[len("postgresql://") :]
        self.database_url = url
        return self


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()

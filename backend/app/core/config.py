"""Typed application settings for the OrthoOS FastAPI backend."""

from __future__ import annotations

from functools import lru_cache
from typing import Final, Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

APPROVED_LOCAL_HOSTS = frozenset({"localhost", "127.0.0.1"})
APPROVED_APP_DESCRIPTION: Final = (
    "Orthopedic research and education platform. "
    "Research and educational prototype only — not a clinically validated medical device "
    "and not for clinical diagnosis or patient care."
)
APPROVED_LOCAL_CORS_ORIGINS: tuple[str, ...] = (
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:4173",
    "http://localhost:4173",
)
_APPROVED_LOCAL_CORS_ORIGINS_SET = frozenset(APPROVED_LOCAL_CORS_ORIGINS)


class Settings(BaseSettings):
    """Application settings constrained to the local development foundation phase."""

    model_config = SettingsConfigDict(
        env_prefix="ORTHOOS_",
        env_file=None,
        extra="ignore",
        frozen=True,
    )

    app_title: Literal["OrthoOS API"] = "OrthoOS API"
    app_description: Literal[
        "Orthopedic research and education platform. "
        "Research and educational prototype only — not a clinically validated medical device "
        "and not for clinical diagnosis or patient care."
    ] = (
        "Orthopedic research and education platform. "
        "Research and educational prototype only — not a clinically validated medical device "
        "and not for clinical diagnosis or patient care."
    )
    service_name: Literal["OrthoOS"] = "OrthoOS"
    app_version: Literal["0.1.0"] = "0.1.0"
    environment: Literal["development"] = "development"
    debug: Literal[False] = False
    docs_enabled: Literal[True] = True
    api_v1_prefix: Literal["/api/v1"] = "/api/v1"
    allowed_hosts: tuple[str, ...] = ("localhost", "127.0.0.1")
    cors_allowed_origins: tuple[str, ...] = APPROVED_LOCAL_CORS_ORIGINS

    @field_validator("allowed_hosts")
    @classmethod
    def validate_allowed_hosts(cls, value: tuple[str, ...]) -> tuple[str, ...]:
        """Reject empty, wildcard, or non-local host entries."""
        if not value:
            raise ValueError("allowed_hosts must contain at least one approved local host.")
        invalid_hosts = [host for host in value if host not in APPROVED_LOCAL_HOSTS]
        if invalid_hosts:
            raise ValueError(
                f"Only approved local hosts {sorted(APPROVED_LOCAL_HOSTS)} are permitted; "
                f"received disallowed hosts: {invalid_hosts}"
            )
        return value

    @field_validator("cors_allowed_origins")
    @classmethod
    def validate_cors_allowed_origins(cls, value: tuple[str, ...]) -> tuple[str, ...]:
        """Allow only exact approved local frontend origins without duplicates or wildcards."""
        if len(set(value)) != len(value):
            raise ValueError("Duplicate origins are not permitted in cors_allowed_origins.")
        invalid_origins = [
            origin for origin in value if origin not in _APPROVED_LOCAL_CORS_ORIGINS_SET
        ]
        if invalid_origins:
            raise ValueError(
                "Only exact approved local frontend origins "
                f"{list(APPROVED_LOCAL_CORS_ORIGINS)} are permitted; "
                f"received disallowed origins: {invalid_origins}"
            )
        return value


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached application settings loaded from process environment variables."""
    return Settings()

"""Typed application settings for the OrthoOS FastAPI backend."""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

APPROVED_LOCAL_HOSTS = frozenset({"localhost", "127.0.0.1"})


class Settings(BaseSettings):
    """Application settings constrained to the local development foundation phase."""

    model_config = SettingsConfigDict(
        env_prefix="ORTHOOS_",
        env_file=None,
        extra="ignore",
        frozen=True,
    )

    app_title: Literal["OrthoOS API"] = "OrthoOS API"
    app_description: str = (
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


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached application settings loaded from process environment variables."""
    return Settings()

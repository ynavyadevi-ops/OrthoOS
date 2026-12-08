"""Unit tests for OrthoOS typed Pydantic application configuration."""

from __future__ import annotations

from collections.abc import Iterator

import pytest
from pydantic import ValidationError

from backend.app.core.config import Settings, get_settings


@pytest.fixture(autouse=True)
def _reset_settings_cache() -> Iterator[None]:
    """Ensure cached settings never leak across configuration tests."""
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


def test_default_development_configuration() -> None:
    """Verify default settings enforce development mode and docs configuration."""
    settings = Settings()
    assert settings.environment == "development"
    assert settings.docs_enabled is True
    assert settings.api_v1_prefix == "/api/v1"


def test_application_identity_and_version() -> None:
    """Verify fixed service identity, title, version, and research disclaimer."""
    settings = Settings()
    assert settings.service_name == "OrthoOS"
    assert settings.app_title == "OrthoOS API"
    assert settings.app_version == "0.1.0"
    assert "research and educational" in settings.app_description.lower()


def test_debug_disabled_by_default() -> None:
    """Verify debug mode is disabled in default settings."""
    settings = Settings()
    assert settings.debug is False


def test_approved_local_hosts() -> None:
    """Verify default and subset approved local host configurations."""
    default_settings = Settings()
    assert default_settings.allowed_hosts == ("localhost", "127.0.0.1")

    single_host_settings = Settings(allowed_hosts=("127.0.0.1",))
    assert single_host_settings.allowed_hosts == ("127.0.0.1",)


def test_valid_supported_environment_via_env_var(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify valid ORTHOOS_ENVIRONMENT=development loads cleanly via get_settings."""
    monkeypatch.setenv("ORTHOOS_ENVIRONMENT", "development")
    settings = get_settings()
    assert settings.environment == "development"


@pytest.mark.parametrize("invalid_env", ["production", "staging", "local", "test", "invalid"])
def test_reject_invalid_or_production_environment(
    monkeypatch: pytest.MonkeyPatch,
    invalid_env: str,
) -> None:
    """Verify unsupported or production environment values are rejected."""
    monkeypatch.setenv("ORTHOOS_ENVIRONMENT", invalid_env)
    with pytest.raises(ValidationError):
        get_settings()


def test_reject_debug_override(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify enabling debug mode via environment variable is rejected."""
    monkeypatch.setenv("ORTHOOS_DEBUG", "true")
    with pytest.raises(ValidationError):
        get_settings()


@pytest.mark.parametrize(
    "bad_hosts",
    [
        (),
        ("*",),
        ("192.0.2.10",),
        ("localhost", "*"),
        ("example.com",),
    ],
)
def test_reject_insecure_allowed_hosts(bad_hosts: tuple[str, ...]) -> None:
    """Verify empty, wildcard, or non-local allowed_hosts overrides are rejected."""
    with pytest.raises(ValidationError):
        Settings(allowed_hosts=bad_hosts)


def test_reject_disabling_docs_in_development_foundation(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify disabling OpenAPI docs in Phase 1.2.3 development config is rejected."""
    monkeypatch.setenv("ORTHOOS_DOCS_ENABLED", "false")
    with pytest.raises(ValidationError):
        get_settings()

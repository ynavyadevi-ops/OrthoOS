"""Unit tests for OrthoOS typed Pydantic application configuration."""

from __future__ import annotations

import os
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

import pytest
from pydantic import ValidationError
from pydantic_settings import SettingsError

from backend.app.core.config import (
    APPROVED_APP_DESCRIPTION,
    APPROVED_LOCAL_CORS_ORIGINS,
    Settings,
    get_settings,
)


def _clear_ambient_orthoos_env(monkeypatch: pytest.MonkeyPatch) -> None:
    """Remove ambient ORTHOOS_* environment variables case-insensitively using a key snapshot."""
    for env_key in tuple(os.environ):
        if env_key.upper().startswith("ORTHOOS_"):
            monkeypatch.delenv(env_key, raising=False)


@contextmanager
def _isolated_orthoos_env_and_cache(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    """Strip ambient ORTHOOS_* env vars via monkeypatch and clear get_settings cache."""
    _clear_ambient_orthoos_env(monkeypatch)
    get_settings.cache_clear()
    try:
        yield
    finally:
        get_settings.cache_clear()


@pytest.fixture(autouse=True)
def _reset_settings_cache(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    """Ensure ambient env vars and cached settings never leak across configuration tests."""
    with _isolated_orthoos_env_and_cache(monkeypatch):
        yield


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
    assert settings.app_description == APPROVED_APP_DESCRIPTION
    assert "research and educational" in settings.app_description.lower()


def test_app_description_is_immutable_except_for_exact_approved_text(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify constructor and environment overrides of app_description fail unless exact."""
    exact_ctor = Settings(app_description=APPROVED_APP_DESCRIPTION)
    assert exact_ctor.app_description == APPROVED_APP_DESCRIPTION

    monkeypatch.setenv("ORTHOOS_APP_DESCRIPTION", APPROVED_APP_DESCRIPTION)
    exact_env = get_settings()
    assert exact_env.app_description == APPROVED_APP_DESCRIPTION

    bad_ctor_kwargs: dict[str, Any] = {
        "app_description": "Clinically validated diagnostic device.",
    }
    with pytest.raises(ValidationError):
        Settings(**bad_ctor_kwargs)

    with pytest.raises(ValidationError):
        Settings.model_validate({"app_description": "Clinically validated diagnostic device."})

    get_settings.cache_clear()
    monkeypatch.setenv("ORTHOOS_APP_DESCRIPTION", "Clinically validated diagnostic device.")
    with pytest.raises(ValidationError):
        get_settings()


def test_settings_cache_and_case_insensitive_env_isolation(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify get_settings caching behavior and case-insensitive ORTHOOS_* env cleanup."""
    monkeypatch.setenv("ORTHOOS_CORS_ALLOWED_ORIGINS", '["http://127.0.0.1:5173"]')
    cached_first = get_settings()
    assert get_settings() is cached_first
    assert cached_first.cors_allowed_origins == ("http://127.0.0.1:5173",)

    get_settings.cache_clear()
    monkeypatch.delenv("ORTHOOS_CORS_ALLOWED_ORIGINS", raising=False)
    refreshed = get_settings()
    assert refreshed is not cached_first
    assert refreshed.cors_allowed_origins == APPROVED_LOCAL_CORS_ORIGINS

    with monkeypatch.context() as scoped_patch:
        scoped_patch.setenv("orthoos_environment", "production")
        scoped_patch.setenv("OrthoOS_Debug", "true")
        scoped_patch.setenv("ORTHOOS_APP_DESCRIPTION", "Temporary override")
        _clear_ambient_orthoos_env(scoped_patch)
        assert Settings().environment == "development"
        assert Settings().app_description == APPROVED_APP_DESCRIPTION


def test_autouse_fixture_clears_and_restores_ambient_env_and_cache(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify _reset_settings_cache strips ambient ORTHOOS_* vars, clears cache, and restores."""
    # Populate cache first before simulating invalid ambient variables
    monkeypatch.setenv("ORTHOOS_CORS_ALLOWED_ORIGINS", '["http://127.0.0.1:5173"]')
    get_settings.cache_clear()
    pre_cached = get_settings()
    assert pre_cached.cors_allowed_origins == ("http://127.0.0.1:5173",)

    sentinel_key = "OrthoOS_Test_Sentinel_Temp"
    monkeypatch.setenv(sentinel_key, "sentinel_value")
    monkeypatch.setenv("orthoos_environment", "production")
    monkeypatch.setenv("UNRELATED_ENV_MARKER", "preserve_me")

    with monkeypatch.context() as inner_patch:
        with _isolated_orthoos_env_and_cache(inner_patch):
            assert sentinel_key not in os.environ
            assert "orthoos_environment" not in {k.lower() for k in os.environ}
            assert os.environ.get("UNRELATED_ENV_MARKER") == "preserve_me"

            # Cache was cleared on setup; Settings loads clean defaults without ambient overrides
            clean_settings = get_settings()
            assert clean_settings is not pre_cached
            assert clean_settings.environment == "development"
            assert clean_settings.cors_allowed_origins == APPROVED_LOCAL_CORS_ORIGINS

            # Individual test overrides within fixture scope remain active until teardown
            inner_patch.setenv("ORTHOOS_CORS_ALLOWED_ORIGINS", '["http://localhost:4173"]')
            get_settings.cache_clear()
            assert get_settings().cors_allowed_origins == ("http://localhost:4173",)

    # Outer test environment values restored cleanly and cache cleared after fixture teardown
    assert os.environ.get(sentinel_key) == "sentinel_value"
    assert os.environ.get("orthoos_environment") == "production"
    assert os.environ.get("UNRELATED_ENV_MARKER") == "preserve_me"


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


def test_default_cors_allowed_origins(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify default cors_allowed_origins equals the four exact approved local origins."""
    monkeypatch.delenv("ORTHOOS_CORS_ALLOWED_ORIGINS", raising=False)
    monkeypatch.delenv("ORTHOOS_ENVIRONMENT", raising=False)
    settings = get_settings()
    assert settings.cors_allowed_origins == APPROVED_LOCAL_CORS_ORIGINS
    assert settings.cors_allowed_origins == (
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:4173",
        "http://localhost:4173",
    )


def test_cors_allowed_origins_subset_and_empty_disable(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify validated subset and empty tuple are accepted cleanly."""
    monkeypatch.delenv("ORTHOOS_CORS_ALLOWED_ORIGINS", raising=False)
    subset = Settings(cors_allowed_origins=("http://127.0.0.1:5173",))
    assert subset.cors_allowed_origins == ("http://127.0.0.1:5173",)

    disabled = Settings(cors_allowed_origins=())
    assert disabled.cors_allowed_origins == ()


def test_reject_duplicate_cors_origins() -> None:
    """Verify duplicate origins in cors_allowed_origins raise ValidationError."""
    with pytest.raises(ValidationError):
        Settings(
            cors_allowed_origins=(
                "http://127.0.0.1:5173",
                "http://127.0.0.1:5173",
            )
        )


@pytest.mark.parametrize(
    "bad_origin",
    [
        "*",
        "http://127.0.0.1:*",
        "^http://localhost:\\d+$",
        "not-a-url",
        "null",
        "https://example.com",
        "https://127.0.0.1:5173",
        "ws://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
        "http://user:pass@127.0.0.1:5173",
        "http://127.0.0.1:5173/",
        "http://127.0.0.1:5173/api",
        "http://127.0.0.1:5173?foo=bar",
        "http://127.0.0.1:5173#frag",
    ],
)
def test_reject_disallowed_or_malformed_cors_origins(bad_origin: str) -> None:
    """Verify wildcards, regexes, credentials, paths, ports, and wrong schemes are rejected."""
    with pytest.raises(ValidationError):
        Settings(cors_allowed_origins=(bad_origin,))


def test_cors_env_override_parsing_and_validation(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify ORTHOOS_CORS_ALLOWED_ORIGINS env overrides parse valid JSON and reject bad inputs."""
    monkeypatch.delenv("ORTHOOS_ENVIRONMENT", raising=False)
    monkeypatch.setenv(
        "ORTHOOS_CORS_ALLOWED_ORIGINS",
        '["http://127.0.0.1:5173","http://localhost:4173"]',
    )
    settings = get_settings()
    assert settings.cors_allowed_origins == (
        "http://127.0.0.1:5173",
        "http://localhost:4173",
    )

    get_settings.cache_clear()
    monkeypatch.setenv("ORTHOOS_CORS_ALLOWED_ORIGINS", "[]")
    assert get_settings().cors_allowed_origins == ()

    get_settings.cache_clear()
    monkeypatch.setenv("ORTHOOS_CORS_ALLOWED_ORIGINS", '["https://evil.example"]')
    with pytest.raises(ValidationError):
        get_settings()

    get_settings.cache_clear()
    monkeypatch.setenv("ORTHOOS_CORS_ALLOWED_ORIGINS", "http://127.0.0.1:5173")
    with pytest.raises(SettingsError):
        get_settings()

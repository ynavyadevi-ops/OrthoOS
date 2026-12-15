"""FastAPI application factory and ASGI entrypoint for OrthoOS."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from backend.app.api.router import api_router
from backend.app.core.config import Settings, get_settings


def create_app(settings: Settings | None = None) -> FastAPI:
    """Create and configure an isolated OrthoOS FastAPI application instance."""
    resolved_settings = settings if settings is not None else get_settings()

    application = FastAPI(
        title=resolved_settings.app_title,
        version=resolved_settings.app_version,
        description=resolved_settings.app_description,
        debug=resolved_settings.debug,
        docs_url="/docs" if resolved_settings.docs_enabled else None,
        openapi_url="/openapi.json",
        redoc_url=None,
    )
    application.state.settings = resolved_settings
    # Register CORSMiddleware before TrustedHostMiddleware so Starlette executes
    # TrustedHost first on all incoming requests (including OPTIONS preflight).
    if resolved_settings.environment == "development" and resolved_settings.cors_allowed_origins:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=list(resolved_settings.cors_allowed_origins),
            allow_methods=["GET"],
            allow_headers=[],
            allow_credentials=False,
            allow_origin_regex=None,
            allow_private_network=False,
        )
    application.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=list(resolved_settings.allowed_hosts),
    )
    application.include_router(api_router, prefix=resolved_settings.api_v1_prefix)
    return application


app = create_app()

"""Liveness health endpoint for OrthoOS API v1."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Request, status

from backend.app.core.config import Settings, get_settings
from backend.app.schemas.health import HealthResponse

router = APIRouter(tags=["System"])


def _resolve_request_settings(request: Request) -> Settings:
    """Resolve settings bound to the active FastAPI app instance or fallback to get_settings."""
    app_settings = getattr(request.app.state, "settings", None)
    if isinstance(app_settings, Settings):
        return app_settings
    return get_settings()


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Application liveness health check",
    description=(
        "Returns deterministic application liveness metadata only. "
        "Does not verify databases, external AI endpoints, or clinical readiness."
    ),
)
def get_health(
    settings: Annotated[Settings, Depends(_resolve_request_settings)],
) -> HealthResponse:
    """Return deterministic liveness metadata for the OrthoOS service."""
    return HealthResponse(
        status="healthy",
        service=settings.service_name,
        version=settings.app_version,
        environment=settings.environment,
    )

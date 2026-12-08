"""Typed schema for the OrthoOS liveness health endpoint."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict


class HealthResponse(BaseModel):
    """Deterministic liveness health response contract."""

    model_config = ConfigDict(extra="forbid")

    status: Literal["healthy"] = "healthy"
    service: Literal["OrthoOS"] = "OrthoOS"
    version: Literal["0.1.0"] = "0.1.0"
    environment: Literal["development"] = "development"

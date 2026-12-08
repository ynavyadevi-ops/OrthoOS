"""Versioned API router composition for OrthoOS."""

from __future__ import annotations

from fastapi import APIRouter

from backend.app.api.v1.health import router as health_v1_router

api_router = APIRouter()
api_router.include_router(health_v1_router)

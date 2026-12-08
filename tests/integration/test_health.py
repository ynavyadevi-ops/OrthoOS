"""Integration tests for OrthoOS FastAPI application factory and health endpoint."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import Settings
from backend.app.main import app, create_app

EXPECTED_HEALTH_PAYLOAD = {
    "status": "healthy",
    "service": "OrthoOS",
    "version": "0.1.0",
    "environment": "development",
}


@pytest.fixture
def client() -> TestClient:
    """Return a TestClient bound to an approved local base URL."""
    return TestClient(app, base_url="http://127.0.0.1")


def test_health_endpoint_returns_expected_json(client: TestClient) -> None:
    """Verify GET /api/v1/health returns HTTP 200 and exact JSON contract."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/json")
    assert response.json() == EXPECTED_HEALTH_PAYLOAD


def test_repeat_health_requests_are_consistent(client: TestClient) -> None:
    """Verify repeat health checks are deterministic and identical."""
    first = client.get("/api/v1/health")
    second = client.get("/api/v1/health")
    assert first.status_code == 200
    assert second.status_code == 200
    assert first.json() == second.json() == EXPECTED_HEALTH_PAYLOAD


@pytest.mark.parametrize("path", ["/", "/health", "/api/v1/nonexistent", "/redoc"])
def test_unknown_or_disabled_routes_return_404(client: TestClient, path: str) -> None:
    """Verify unimplemented, root, and disabled ReDoc routes return HTTP 404."""
    response = client.get(path)
    assert response.status_code == 404


def test_unsupported_post_to_health_returns_405(client: TestClient) -> None:
    """Verify POST /api/v1/health returns HTTP 405 Method Not Allowed."""
    response = client.post("/api/v1/health")
    assert response.status_code == 405


@pytest.mark.parametrize("bad_host", ["testserver", "evil.example.com", "0.0.0.0:8000"])
def test_unapproved_host_header_returns_400(client: TestClient, bad_host: str) -> None:
    """Verify TrustedHostMiddleware rejects unapproved Host headers with HTTP 400."""
    response = client.get("/api/v1/health", headers={"Host": bad_host})
    assert response.status_code == 400


@pytest.mark.parametrize("approved_base_url", ["http://127.0.0.1", "http://localhost"])
def test_both_approved_local_hosts_succeed(approved_base_url: str) -> None:
    """Verify both approved local hosts work cleanly through TrustedHostMiddleware."""
    local_client = TestClient(app, base_url=approved_base_url)
    response = local_client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == EXPECTED_HEALTH_PAYLOAD


def test_swagger_ui_returns_html(client: TestClient) -> None:
    """Verify GET /docs returns HTTP 200 with Swagger UI HTML."""
    response = client.get("/docs")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert "OrthoOS API" in response.text
    assert "SwaggerUIBundle" in response.text


def test_openapi_schema_contains_health_route_and_model(client: TestClient) -> None:
    """Verify GET /openapi.json returns valid JSON describing /api/v1/health."""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/json")

    schema = response.json()
    assert schema["info"]["title"] == "OrthoOS API"
    assert schema["info"]["version"] == "0.1.0"
    assert "/api/v1/health" in schema["paths"]

    health_get = schema["paths"]["/api/v1/health"]["get"]
    assert health_get["tags"] == ["System"]
    assert "200" in health_get["responses"]
    assert "HealthResponse" in schema["components"]["schemas"]


def test_application_factory_creates_isolated_instance() -> None:
    """Verify create_app creates isolated FastAPI instances with independent settings."""
    isolated_settings = Settings(allowed_hosts=("localhost",))
    isolated_app = create_app(settings=isolated_settings)
    assert isolated_app is not app

    localhost_client = TestClient(isolated_app, base_url="http://localhost")
    assert localhost_client.get("/api/v1/health").status_code == 200

    loopback_client = TestClient(isolated_app, base_url="http://127.0.0.1")
    assert loopback_client.get("/api/v1/health").status_code == 400


def test_no_unexpected_cors_headers(client: TestClient) -> None:
    """Verify CORS middleware is not enabled and wildcard CORS headers are absent."""
    response = client.get("/api/v1/health", headers={"Origin": "https://example.com"})
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers
    assert "access-control-allow-credentials" not in response.headers

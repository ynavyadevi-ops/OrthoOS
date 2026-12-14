"""Integration tests for OrthoOS FastAPI application factory and health endpoint."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import APPROVED_LOCAL_CORS_ORIGINS, Settings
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
    """Verify disallowed external Origin receives no CORS allow-origin or credentials headers."""
    response = client.get("/api/v1/health", headers={"Origin": "https://example.com"})
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers
    assert "access-control-allow-credentials" not in response.headers


@pytest.mark.parametrize("origin", APPROVED_LOCAL_CORS_ORIGINS)
def test_approved_cors_origins_receive_exact_get_permission(
    client: TestClient,
    origin: str,
) -> None:
    """Verify GET /api/v1/health returns exact Origin permission without credentials."""
    response = client.get("/api/v1/health", headers={"Origin": origin})
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == origin
    assert "access-control-allow-credentials" not in response.headers
    assert response.json() == EXPECTED_HEALTH_PAYLOAD


def test_get_without_origin_returns_no_cors_headers(client: TestClient) -> None:
    """Verify same-origin/non-Origin GET omits CORS allow headers."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers
    assert "access-control-allow-credentials" not in response.headers


@pytest.mark.parametrize(
    "bad_origin",
    [
        "https://example.com",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
        "https://127.0.0.1:5173",
        "null",
    ],
)
def test_disallowed_origins_receive_no_cors_permission(
    client: TestClient,
    bad_origin: str,
) -> None:
    """Verify disallowed origins, wrong ports, and null receive no CORS permission."""
    response = client.get("/api/v1/health", headers={"Origin": bad_origin})
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers
    assert "access-control-allow-credentials" not in response.headers


@pytest.mark.parametrize("origin", APPROVED_LOCAL_CORS_ORIGINS)
def test_approved_cors_preflight_options_succeeds(client: TestClient, origin: str) -> None:
    """Verify OPTIONS preflight for GET from each approved origin succeeds cleanly."""
    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == origin
    assert response.headers.get("access-control-allow-methods") == "GET"
    assert "access-control-allow-credentials" not in response.headers


def test_rejected_cors_preflight_scenarios(client: TestClient) -> None:
    """Verify preflights with disallowed origin, method, header, or PNA fail with 400."""
    bad_origin = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://127.0.0.1:3000",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert bad_origin.status_code == 400
    assert "access-control-allow-origin" not in bad_origin.headers

    null_origin = client.options(
        "/api/v1/health",
        headers={
            "Origin": "null",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert null_origin.status_code == 400
    assert "access-control-allow-origin" not in null_origin.headers

    bad_method = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert bad_method.status_code == 400
    assert "method" in bad_method.text.lower()

    bad_header = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "X-Custom-Header",
        },
    )
    assert bad_header.status_code == 400
    assert "headers" in bad_header.text.lower()

    pna_request = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Private-Network": "true",
        },
    )
    assert pna_request.status_code == 400
    assert "access-control-allow-private-network" not in pna_request.headers
    assert "private-network" in pna_request.text.lower()


def test_trusted_host_rejects_invalid_host_before_cors_on_get_and_preflight(
    client: TestClient,
) -> None:
    """Verify TrustedHostMiddleware executes before CORSMiddleware on invalid Host."""
    bad_get = client.get(
        "/api/v1/health",
        headers={
            "Host": "evil.example.com",
            "Origin": "http://127.0.0.1:5173",
        },
    )
    assert bad_get.status_code == 400
    assert "access-control-allow-origin" not in bad_get.headers

    bad_preflight = client.options(
        "/api/v1/health",
        headers={
            "Host": "evil.example.com",
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert bad_preflight.status_code == 400
    assert "invalid host header" in bad_preflight.text.lower()
    assert "access-control-allow-origin" not in bad_preflight.headers


def test_cors_subset_and_disabled_allowlist_behavior() -> None:
    """Verify subset allowlist and empty tuple disablement work per app instance."""
    subset_app = create_app(Settings(cors_allowed_origins=("http://127.0.0.1:5173",)))
    subset_client = TestClient(subset_app, base_url="http://127.0.0.1")

    allowed_resp = subset_client.get(
        "/api/v1/health",
        headers={"Origin": "http://127.0.0.1:5173"},
    )
    assert allowed_resp.status_code == 200
    assert allowed_resp.headers.get("access-control-allow-origin") == "http://127.0.0.1:5173"

    omitted_resp = subset_client.get(
        "/api/v1/health",
        headers={"Origin": "http://localhost:5173"},
    )
    assert omitted_resp.status_code == 200
    assert "access-control-allow-origin" not in omitted_resp.headers

    disabled_app = create_app(Settings(cors_allowed_origins=()))
    disabled_client = TestClient(disabled_app, base_url="http://127.0.0.1")
    no_cors_get = disabled_client.get(
        "/api/v1/health",
        headers={"Origin": "http://127.0.0.1:5173"},
    )
    assert no_cors_get.status_code == 200
    assert "access-control-allow-origin" not in no_cors_get.headers
    assert (
        disabled_client.options(
            "/api/v1/health",
            headers={
                "Origin": "http://127.0.0.1:5173",
                "Access-Control-Request-Method": "GET",
            },
        ).status_code
        == 405
    )


def test_non_development_cors_guard_validation_bypass_simulation() -> None:
    """Verify defensive non-development guard omits CORSMiddleware in create_app.

    Note: Uses Settings.model_construct() strictly as a validation-bypass simulation;
    normal runtime Settings validation rejects non-development environment values.
    """
    simulated_settings = Settings.model_construct(
        app_title="OrthoOS API",
        app_description="Research and educational prototype only.",
        service_name="OrthoOS",
        app_version="0.1.0",
        environment="production",
        debug=False,
        docs_enabled=True,
        api_v1_prefix="/api/v1",
        allowed_hosts=("localhost", "127.0.0.1"),
        cors_allowed_origins=APPROVED_LOCAL_CORS_ORIGINS,
    )
    non_dev_app = create_app(settings=simulated_settings)
    assert [getattr(mw.cls, "__name__", "") for mw in app.user_middleware] == [
        "TrustedHostMiddleware",
        "CORSMiddleware",
    ]
    assert [getattr(mw.cls, "__name__", "") for mw in non_dev_app.user_middleware] == [
        "TrustedHostMiddleware"
    ]

    non_dev_client = TestClient(non_dev_app, base_url="http://127.0.0.1")
    response = non_dev_client.get(
        "/openapi.json",
        headers={"Origin": "http://127.0.0.1:5173"},
    )
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers
    assert (
        non_dev_client.options(
            "/openapi.json",
            headers={
                "Origin": "http://127.0.0.1:5173",
                "Access-Control-Request-Method": "GET",
            },
        ).status_code
        == 405
    )

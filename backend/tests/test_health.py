from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app

client = TestClient(app)


def test_health_response() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "BillWise AI", "version": "0.1.0"}


def test_local_cors_preflight() -> None:
    response = client.options(
        "/api/v1/health",
        headers={"Origin": "http://127.0.0.1:5173", "Access-Control-Request-Method": "GET"},
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:5173"


def test_unknown_origin_is_not_allowed() -> None:
    response = client.get("/api/v1/health", headers={"Origin": "https://example.com"})
    assert "access-control-allow-origin" not in response.headers


def test_unknown_route() -> None:
    assert client.get("/api/v1/missing").status_code == 404


def test_unexpected_error_does_not_expose_details() -> None:
    def fail_settings() -> None:
        raise RuntimeError("internal detail")

    app.dependency_overrides[get_settings] = fail_settings
    try:
        response = TestClient(app, raise_server_exceptions=False).get("/api/v1/health")
        assert response.status_code == 500
        assert response.json() == {"detail": "Internal server error"}
    finally:
        app.dependency_overrides.pop(get_settings, None)

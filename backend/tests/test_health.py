from fastapi.testclient import TestClient
import pytest

from app.core.config import get_settings
from app.db.session import make_engine
from app.main import create_app


@pytest.fixture
def client(tmp_path):
    engine = make_engine(f"sqlite:///{(tmp_path / 'health-test.db').as_posix()}")
    with TestClient(create_app(engine)) as test_client:
        yield test_client
    engine.dispose()


def test_health_response(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "BillWise AI", "version": "0.1.0"}


def test_local_cors_preflight(client):
    response = client.options(
        "/api/v1/health",
        headers={"Origin": "http://127.0.0.1:5173", "Access-Control-Request-Method": "GET"},
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:5173"


def test_unknown_origin_is_not_allowed(client):
    response = client.get("/api/v1/health", headers={"Origin": "https://example.com"})
    assert "access-control-allow-origin" not in response.headers


def test_unknown_route(client):
    assert client.get("/api/v1/missing").status_code == 404


def test_unexpected_error_does_not_expose_details(client):
    def fail_settings():
        raise RuntimeError("internal detail")

    client.app.dependency_overrides[get_settings] = fail_settings
    try:
        response = TestClient(client.app, raise_server_exceptions=False).get("/api/v1/health")
        assert response.status_code == 500
        assert response.json() == {"detail": "Internal server error"}
    finally:
        client.app.dependency_overrides.pop(get_settings, None)

from collections.abc import Iterator

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.main import app


def test_health_ok(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "db": "ok"}


def test_health_db_down(client: TestClient) -> None:
    def broken() -> Iterator[Session]:
        raise OperationalError("SELECT 1", {}, Exception("down"))
        yield  # pragma: no cover

    app.dependency_overrides[get_db] = broken
    response = client.get("/api/health")
    assert response.status_code == 503
    assert response.json() == {"status": "degraded", "db": "down"}

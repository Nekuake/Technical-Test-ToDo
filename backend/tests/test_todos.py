import json

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.main import app
from app.repositories.todos import get_repository
from scripts.seed_db import SEED_FILE, seed_db


def test_list_is_empty(client: TestClient):
    assert client.get("/todos").json() == []


def test_title_limit_is_200_characters(client: TestClient):
    assert client.post("/todos", json={"title": "a" * 200}).status_code == 201
    assert client.post("/todos", json={"title": "a" * 201}).status_code == 422


def test_create_and_list(client: TestClient):
    res = client.post("/todos", json={"title": "Write tests"})

    assert res.status_code == 201
    created = res.json()
    assert created == {"id": created["id"], "title": "Write tests", "completed": False}
    assert client.get("/todos").json() == [created]


def test_blank_title_is_rejected(client: TestClient):
    assert client.post("/todos", json={"title": "   "}).status_code == 422
    assert client.get("/todos").json() == []


def test_unknown_fields_are_rejected(client: TestClient):
    assert client.post("/todos", json={"title": "x", "done": True}).status_code == 422


def test_database_down_returns_503(client: TestClient):
    def unavailable():
        raise OperationalError("SELECT 1", None, Exception("down"))

    app.dependency_overrides[get_repository] = unavailable
    try:
        assert client.get("/todos").status_code == 503
    finally:
        app.dependency_overrides.clear()


def test_seed_is_idempotent(client: TestClient):
    seed_db()
    seed_db()

    seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    todos = client.get("/todos").json()
    assert [t["title"] for t in todos] == [t["title"] for t in seed]

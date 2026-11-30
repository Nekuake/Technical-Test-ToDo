import json
from concurrent.futures import ThreadPoolExecutor
from uuid import UUID, uuid4

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.db import engine
from app.main import app
from app.models.todos import Todo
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
    assert created == {
        "id": created["id"],
        "title": "Write tests",
        "completed": False,
        "description": "",
        "favorite": False,
    }
    assert client.get("/todos").json() == [created]


def test_parallel_creates_are_all_saved(client: TestClient):
    def create(i: int) -> int:
        return client.post("/todos", json={"title": f"Todo {i}"}).status_code

    with ThreadPoolExecutor(max_workers=10) as pool:
        statuses = list(pool.map(create, range(50)))

    todos = client.get("/todos").json()
    assert statuses == [201] * 50
    assert len(todos) == 50
    assert len({todo["id"] for todo in todos}) == 50


def test_blank_title_is_rejected(client: TestClient):
    assert client.post("/todos", json={"title": "   "}).status_code == 422
    assert client.get("/todos").json() == []


def test_update_completed(client: TestClient):
    todo = client.post("/todos", json={"title": "Finish task 4"}).json()

    res = client.patch(f"/todos/{todo['id']}", json={"completed": True})

    assert res.status_code == 200
    assert res.json() == {**todo, "completed": True}
    assert client.get("/todos").json() == [{**todo, "completed": True}]


def test_create_with_description_and_favorite(client: TestClient):
    res = client.post(
        "/todos",
        json={"title": "Plan trip", "description": "Book flights", "favorite": True},
    )

    assert res.status_code == 201
    assert res.json()["description"] == "Book flights"
    assert res.json()["favorite"] is True


def test_update_description_and_favorite(client: TestClient):
    todo = client.post("/todos", json={"title": "Read"}).json()

    res = client.patch(
        f"/todos/{todo['id']}", json={"description": "Two chapters", "favorite": True}
    )

    assert res.json() == {**todo, "description": "Two chapters", "favorite": True}
    unmarked = client.patch(f"/todos/{todo['id']}", json={"favorite": False}).json()
    assert unmarked["favorite"] is False
    assert unmarked["description"] == "Two chapters"


def test_description_limit_is_500_characters(client: TestClient):
    long = {"title": "x", "description": "a" * 501}
    assert (
        client.post("/todos", json={**long, "description": "a" * 500}).status_code
        == 201
    )
    assert client.post("/todos", json=long).status_code == 422
    todo = client.post("/todos", json={"title": "y"}).json()
    assert client.patch(f"/todos/{todo['id']}", json=long).status_code == 422


def test_update_title(client: TestClient):
    todo = client.post("/todos", json={"title": "Old title"}).json()

    res = client.patch(f"/todos/{todo['id']}", json={"title": "New title"})

    assert res.json() == {**todo, "title": "New title"}


def test_update_blank_title_is_rejected(client: TestClient):
    todo = client.post("/todos", json={"title": "Keep me"}).json()

    assert client.patch(f"/todos/{todo['id']}", json={"title": " "}).status_code == 422
    assert client.get("/todos").json() == [todo]


def test_update_without_fields_is_bad_request(client: TestClient):
    todo = client.post("/todos", json={"title": "Stay as is"}).json()

    assert client.patch(f"/todos/{todo['id']}", json={}).status_code == 400
    assert client.patch(f"/todos/{todo['id']}", json={"title": None}).status_code == 400


def test_unknown_fields_are_rejected(client: TestClient):
    assert client.post("/todos", json={"title": "x", "done": True}).status_code == 422
    todo = client.post("/todos", json={"title": "x"}).json()
    assert client.patch(f"/todos/{todo['id']}", json={"done": True}).status_code == 422


def test_invalid_id_is_rejected(client: TestClient):
    assert client.patch("/todos/0", json={"completed": True}).status_code == 422
    assert client.patch("/todos/abc", json={"completed": True}).status_code == 422


def test_database_down_returns_503(client: TestClient):
    def unavailable():
        raise OperationalError("SELECT 1", None, Exception("down"))

    app.dependency_overrides[get_repository] = unavailable
    try:
        assert client.get("/todos").status_code == 503
    finally:
        app.dependency_overrides.clear()


def test_update_unknown_todo_returns_404(client: TestClient):
    assert (
        client.patch(f"/todos/{uuid4()}", json={"completed": True}).status_code == 404
    )


def test_delete(client: TestClient):
    todo = client.post("/todos", json={"title": "Remove me"}).json()

    res = client.delete(f"/todos/{todo['id']}")

    assert res.status_code == 204
    assert client.get("/todos").json() == []


def test_delete_keeps_row_with_deleted_at(client: TestClient):
    todo = client.post("/todos", json={"title": "Soft delete me"}).json()

    client.delete(f"/todos/{todo['id']}")

    with Session(engine) as session:
        row = session.get(Todo, UUID(todo["id"]))
        assert row is not None
        assert row.deleted_at is not None


def test_deleted_todo_cannot_be_updated_or_deleted_again(client: TestClient):
    todo = client.post("/todos", json={"title": "Gone"}).json()
    client.delete(f"/todos/{todo['id']}")

    assert (
        client.patch(f"/todos/{todo['id']}", json={"completed": True}).status_code
        == 404
    )
    assert client.delete(f"/todos/{todo['id']}").status_code == 404


def test_delete_unknown_todo_returns_404(client: TestClient):
    assert client.delete(f"/todos/{uuid4()}").status_code == 404
    assert client.delete("/todos/0").status_code == 422


def test_seed_is_idempotent(client: TestClient):
    seed_db()
    seed_db()

    seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    todos = client.get("/todos").json()
    assert [t["title"] for t in todos] == [t["title"] for t in seed]
    assert all(t["description"] == "" and t["favorite"] is False for t in todos)

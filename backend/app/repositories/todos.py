import json
from pathlib import Path

from app.models.todos import TodoCreate, TodoRead

DATA_FILE = Path(__file__).parent.parent / "todos.json"


class TodoRepository:
    def __init__(self, path: Path = DATA_FILE):
        self.path = path

    def list(self) -> list[TodoRead]:
        with open(self.path, "r", encoding="utf-8") as f:
            return [TodoRead(**todo) for todo in json.load(f)]

    def add(self, todo: TodoCreate) -> TodoRead:
        todos = self.list()
        created = TodoRead(**todo.model_dump())
        todos.append(created)
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump([t.model_dump() for t in todos], f, indent=2)
        return created


def get_repository() -> TodoRepository:
    return TodoRepository()

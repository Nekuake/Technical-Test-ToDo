import json
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import engine
from app.models.todos import Todo, TodoCreate

SEED_FILE = Path(__file__).parent / "todos.json"


def seed_db() -> None:
    with Session(engine) as session:
        if session.scalar(select(Todo.id).limit(1)) is not None:
            return
        seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))
        session.add_all(Todo(**TodoCreate(**todo).model_dump()) for todo in seed)
        session.commit()


if __name__ == "__main__":
    seed_db()

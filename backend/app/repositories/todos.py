from collections.abc import Iterator
from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import engine
from app.models.todos import Todo, TodoCreate, TodoRead, TodoUpdate


class TodoRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(self) -> list[TodoRead]:
        todos = self.session.scalars(
            select(Todo).where(Todo.deleted_at.is_(None)).order_by(Todo.created_at)
        )
        return [TodoRead.model_validate(todo) for todo in todos]

    def add(self, todo: TodoCreate) -> TodoRead:
        row = Todo(**todo.model_dump())
        self.session.add(row)
        self.session.commit()
        return TodoRead.model_validate(row)

    def update(self, todo_id: UUID, changes: TodoUpdate) -> TodoRead | None:
        row = self._get(todo_id)
        if row is None:
            return None
        for field, value in changes.model_dump(exclude_none=True).items():
            setattr(row, field, value)
        self.session.commit()
        return TodoRead.model_validate(row)

    def delete(self, todo_id: UUID) -> bool:
        row = self._get(todo_id)
        if row is None:
            return False
        row.deleted_at = datetime.now(UTC)
        self.session.commit()
        return True

    def _get(self, todo_id: UUID) -> Todo | None:
        return self.session.scalar(
            select(Todo).where(Todo.id == todo_id, Todo.deleted_at.is_(None))
        )


def get_repository() -> Iterator[TodoRepository]:
    with Session(engine) as session:
        yield TodoRepository(session)

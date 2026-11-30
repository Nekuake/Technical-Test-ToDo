from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.models.todos import TodoCreate, TodoRead, TodoUpdate
from app.repositories.todos import TodoRepository, get_repository

router = APIRouter(prefix="/todos", tags=["todos"])

Repository = Annotated[TodoRepository, Depends(get_repository)]


@router.get("")
def get_todos(repo: Repository) -> list[TodoRead]:
    return repo.list()


@router.post("", status_code=status.HTTP_201_CREATED)
def add_todo(todo: TodoCreate, repo: Repository) -> TodoRead:
    return repo.add(todo)


@router.patch("/{todo_id}")
def update_todo(todo_id: UUID, changes: TodoUpdate, repo: Repository) -> TodoRead:
    if not changes.model_dump(exclude_none=True):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "No fields to update")
    todo = repo.update(todo_id, changes)
    if todo is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Todo not found")
    return todo


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: UUID, repo: Repository) -> None:
    if not repo.delete(todo_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Todo not found")

from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.models.todos import TodoCreate, TodoRead
from app.repositories.todos import TodoRepository, get_repository

router = APIRouter(prefix="/todos", tags=["todos"])

Repository = Annotated[TodoRepository, Depends(get_repository)]


@router.get("")
def get_todos(repo: Repository) -> list[TodoRead]:
    return repo.list()


@router.post("", status_code=status.HTTP_201_CREATED)
def add_todo(todo: TodoCreate, repo: Repository) -> TodoRead:
    return repo.add(todo)

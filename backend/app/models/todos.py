from typing import Annotated

from pydantic import BaseModel, StringConstraints

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class TodoCreate(BaseModel):
    title: Title
    completed: bool = False


class TodoRead(BaseModel):
    title: str
    completed: bool

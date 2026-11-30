import os
from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, delete, text
from sqlalchemy.orm import Session

from alembic import command

ADMIN_URL = os.environ.get(
    "TEST_ADMIN_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/postgres"
)
os.environ["DATABASE_URL"] = f"{ADMIN_URL.rsplit('/', 1)[0]}/todolist_test"


@pytest.fixture(scope="session")
def database() -> Iterator[None]:
    admin = create_engine(ADMIN_URL, isolation_level="AUTOCOMMIT")
    with admin.connect() as conn:
        conn.execute(text("DROP DATABASE IF EXISTS todolist_test WITH (FORCE)"))
        conn.execute(text("CREATE DATABASE todolist_test"))
    command.upgrade(Config(Path(__file__).parent.parent / "alembic.ini"), "head")
    yield
    with admin.connect() as conn:
        conn.execute(text("DROP DATABASE todolist_test WITH (FORCE)"))
    admin.dispose()


@pytest.fixture
def client(database: None) -> Iterator[TestClient]:
    from app.db import engine
    from app.main import app
    from app.models.todos import Todo

    with Session(engine) as session:
        session.execute(delete(Todo))
        session.commit()
    with TestClient(app) as client:
        yield client

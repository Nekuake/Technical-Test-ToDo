from alembic import context
from app.db import engine
from app.models.todos import Todo

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Todo.metadata)
    with context.begin_transaction():
        context.run_migrations()

"""add description and favorite to todos

Revision ID: 0003
Revises: 0002
"""

import sqlalchemy as sa

from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"


def upgrade() -> None:
    op.add_column(
        "todos",
        sa.Column("description", sa.String(500), nullable=False, server_default=""),
    )
    op.add_column(
        "todos",
        sa.Column("favorite", sa.Boolean(), nullable=False, server_default=sa.false()),
    )


def downgrade() -> None:
    op.drop_column("todos", "favorite")
    op.drop_column("todos", "description")

"""add live match state

Revision ID: 67c8eec4e4e4
Revises: 32ce8f479919
Create Date: 2026-09-03

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "67c8eec4e4e4"

down_revision: Union[str, None] = "32ce8f479919"

branch_labels: Union[
    str,
    Sequence[str],
    None
] = None

depends_on: Union[
    str,
    Sequence[str],
    None
] = None


def upgrade() -> None:
    op.add_column(
        "matches",
        sa.Column(
            "live_state",
            sa.JSON(),
            nullable=True,
        ),
    )


def downgrade() -> None:
    op.drop_column(
        "matches",
        "live_state",
    )
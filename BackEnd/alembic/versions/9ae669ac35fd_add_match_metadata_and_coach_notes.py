"""add match metadata and coach notes

Revision ID: 9ae669ac35fd
Revises: 7911649a8907
Create Date: 2026-08-28 23:05:37.544142

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "9ae669ac35fd"
down_revision: Union[str, Sequence[str], None] = "7911649a8907"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.create_table(
        "coach_notes",

        sa.Column(
            "id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "player_id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "match_id",
            sa.Integer(),
            nullable=True
        ),

        sa.Column(
            "note",
            sa.Text(),
            nullable=False
        ),

        sa.Column(
            "category",
            sa.String(),
            nullable=True
        ),

        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False
        ),

        sa.ForeignKeyConstraint(
            ["match_id"],
            ["matches.id"]
        ),

        sa.ForeignKeyConstraint(
            ["player_id"],
            ["players.id"]
        ),

        sa.PrimaryKeyConstraint(
            "id"
        )
    )

    op.create_index(
        op.f("ix_coach_notes_id"),
        "coach_notes",
        ["id"],
        unique=False
    )

    # Match date can safely be NULL
    # for existing matches.
    op.add_column(
        "matches",
        sa.Column(
            "match_date",
            sa.Date(),
            nullable=True
        )
    )

    # Existing matches receive SCHEDULED.
    op.add_column(
        "matches",
        sa.Column(
            "status",
            sa.String(),
            nullable=False,
            server_default="SCHEDULED"
        )
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_column(
        "matches",
        "status"
    )

    op.drop_column(
        "matches",
        "match_date"
    )

    op.drop_index(
        op.f("ix_coach_notes_id"),
        table_name="coach_notes"
    )

    op.drop_table(
        "coach_notes"
    )
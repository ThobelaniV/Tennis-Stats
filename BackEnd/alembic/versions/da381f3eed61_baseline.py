"""baseline

Revision ID: da381f3eed61
Revises:
Create Date: 2026-08-28 22:31:32.116810
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "da381f3eed61"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "players",
        sa.Column(
            "id",
            sa.Integer(),
            nullable=False
        ),
        sa.Column(
            "first_name",
            sa.String(),
            nullable=False
        ),
        sa.Column(
            "last_name",
            sa.String(),
            nullable=False
        ),
        sa.Column(
            "age",
            sa.Integer(),
            nullable=False
        ),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        op.f("ix_players_id"),
        "players",
        ["id"],
        unique=False
    )


    op.create_table(
        "matches",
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
            "opponent_name",
            sa.String(),
            nullable=False
        ),
        sa.Column(
            "match_type",
            sa.String(),
            nullable=False
        ),
        sa.Column(
            "court_surface",
            sa.String(),
            nullable=False
        ),

        sa.ForeignKeyConstraint(
            ["player_id"],
            ["players.id"]
        ),

        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        op.f("ix_matches_id"),
        "matches",
        ["id"],
        unique=False
    )


    op.create_table(
        "points",
        sa.Column(
            "id",
            sa.Integer(),
            nullable=False
        ),
        sa.Column(
            "match_id",
            sa.Integer(),
            nullable=False
        ),
        sa.Column(
            "serve_outcome",
            sa.String(),
            nullable=False
        ),
        sa.Column(
            "rally_outcome",
            sa.String(),
            nullable=True
        ),
        sa.Column(
            "rally_length",
            sa.Integer(),
            nullable=True
        ),

        sa.ForeignKeyConstraint(
            ["match_id"],
            ["matches.id"]
        ),

        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        op.f("ix_points_id"),
        "points",
        ["id"],
        unique=False
    )


def downgrade() -> None:

    op.drop_index(
        op.f("ix_points_id"),
        table_name="points"
    )

    op.drop_table(
        "points"
    )


    op.drop_index(
        op.f("ix_matches_id"),
        table_name="matches"
    )

    op.drop_table(
        "matches"
    )


    op.drop_index(
        op.f("ix_players_id"),
        table_name="players"
    )

    op.drop_table(
        "players"
    )
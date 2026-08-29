"""update point serve tracking

Revision ID: 7911649a8907
Revises: da381f3eed61
Create Date: 2026-08-28 22:37:02.698107

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "7911649a8907"
down_revision: Union[str, Sequence[str], None] = "da381f3eed61"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    # STEP 1:
    # Add the new columns as nullable first.
    # Existing rows therefore won't cause an error.

    op.add_column(
        "points",
        sa.Column(
            "serve_number",
            sa.Integer(),
            nullable=True
        )
    )

    op.add_column(
        "points",
        sa.Column(
            "serve_result",
            sa.String(),
            nullable=True
        )
    )

    # STEP 2:
    # Convert existing serve_outcome data
    # into the new format.

    op.execute(
        """
        UPDATE points
        SET
            serve_number = 1,
            serve_result = 'IN'
        WHERE serve_outcome = 'FIRST_SERVE'
        """
    )

    op.execute(
        """
        UPDATE points
        SET
            serve_number = 2,
            serve_result = 'IN'
        WHERE serve_outcome = 'SECOND_SERVE'
        """
    )

    op.execute(
        """
        UPDATE points
        SET
            serve_number = 1,
            serve_result = 'ACE'
        WHERE serve_outcome = 'ACE'
        """
    )

    op.execute(
        """
        UPDATE points
        SET
            serve_number = 2,
            serve_result = 'DOUBLE_FAULT'
        WHERE serve_outcome = 'DOUBLE_FAULT'
        """
    )

    # STEP 3:
    # Now that every existing row has values,
    # make the new columns required.

    with op.batch_alter_table("points") as batch_op:

        batch_op.alter_column(
            "serve_number",
            existing_type=sa.Integer(),
            nullable=False
        )

        batch_op.alter_column(
            "serve_result",
            existing_type=sa.String(),
            nullable=False
        )

        # STEP 4:
        # Remove the old column.

        batch_op.drop_column(
            "serve_outcome"
        )


def downgrade() -> None:

    # Recreate the old column first.

    op.add_column(
        "points",
        sa.Column(
            "serve_outcome",
            sa.String(),
            nullable=True
        )
    )

    # Convert the new representation
    # back to the old representation.

    op.execute(
        """
        UPDATE points
        SET serve_outcome = 'DOUBLE_FAULT'
        WHERE serve_result = 'DOUBLE_FAULT'
        """
    )

    op.execute(
        """
        UPDATE points
        SET serve_outcome = 'ACE'
        WHERE serve_result = 'ACE'
        """
    )

    op.execute(
        """
        UPDATE points
        SET serve_outcome = 'FIRST_SERVE'
        WHERE serve_result = 'IN'
        AND serve_number = 1
        """
    )

    op.execute(
        """
        UPDATE points
        SET serve_outcome = 'SECOND_SERVE'
        WHERE serve_result = 'IN'
        AND serve_number = 2
        """
    )

    # Make serve_outcome required and
    # remove the new columns.

    with op.batch_alter_table("points") as batch_op:

        batch_op.alter_column(
            "serve_outcome",
            existing_type=sa.String(),
            nullable=False
        )

        batch_op.drop_column(
            "serve_result"
        )

        batch_op.drop_column(
            "serve_number"
        )
"""assignments

Revision ID: 0004
Revises: 0003
"""

from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE assignments (
          group_id    uuid NOT NULL,
          giver_id    uuid NOT NULL,
          receiver_id uuid NOT NULL,
          created_at  timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (group_id, giver_id),
          CONSTRAINT assignments_receiver_once UNIQUE (group_id, receiver_id),
          CONSTRAINT assignments_no_self CHECK (giver_id <> receiver_id),
          CONSTRAINT assignments_giver_member FOREIGN KEY (group_id, giver_id)
            REFERENCES group_members(group_id, user_id) ON DELETE CASCADE,
          CONSTRAINT assignments_receiver_member FOREIGN KEY (group_id, receiver_id)
            REFERENCES group_members(group_id, user_id) ON DELETE CASCADE
        )
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE assignments")

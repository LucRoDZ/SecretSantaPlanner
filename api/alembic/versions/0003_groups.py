"""groups and group_members

Revision ID: 0003
Revises: 0002
"""

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("CREATE TYPE group_status AS ENUM ('open', 'drawn')")
    op.execute(
        """
        CREATE TABLE groups (
          id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          admin_id          uuid NOT NULL REFERENCES users(id),
          name              varchar(60) NOT NULL
                            CONSTRAINT groups_name_length CHECK (char_length(name) >= 2),
          description       varchar(280),
          max_budget_euros  integer
                            CONSTRAINT groups_budget_range
                            CHECK (max_budget_euros BETWEEN 1 AND 1000),
          exchange_date     date,
          theme             varchar(12) NOT NULL DEFAULT 'red'
                            CONSTRAINT groups_theme CHECK (theme IN ('red', 'pine', 'graphite')),
          invite_code       varchar(16) NOT NULL UNIQUE,
          status            group_status NOT NULL DEFAULT 'open',
          drawn_at          timestamptz,
          draw_cancelled_at timestamptz,
          created_at        timestamptz NOT NULL DEFAULT now(),
          updated_at        timestamptz NOT NULL DEFAULT now()
        )
        """
    )
    op.execute(
        """
        CREATE TABLE group_members (
          group_id     uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
          user_id      uuid NOT NULL REFERENCES users(id),
          display_name varchar(30) NOT NULL
                       CONSTRAINT group_members_display_name_length
                       CHECK (char_length(display_name) >= 2),
          wishlist     varchar(1000),
          joined_at    timestamptz NOT NULL DEFAULT now(),
          opened_at    timestamptz,
          PRIMARY KEY (group_id, user_id)
        )
        """
    )
    op.execute("CREATE INDEX idx_members_user ON group_members(user_id)")
    op.execute("CREATE INDEX idx_groups_admin ON groups(admin_id)")


def downgrade() -> None:
    op.execute("DROP TABLE group_members")
    op.execute("DROP TABLE groups")
    op.execute("DROP TYPE group_status")

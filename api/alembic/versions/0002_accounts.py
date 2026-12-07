"""users and sessions

Revision ID: 0002
Revises: 0001
"""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE users (
          id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          pseudo        citext NOT NULL UNIQUE
                        CONSTRAINT users_pseudo_format CHECK (pseudo ~ '^[A-Za-z0-9._-]{3,20}$'),
          password_hash text NOT NULL,
          avatar_path   text,
          created_at    timestamptz NOT NULL DEFAULT now(),
          last_login_at timestamptz,
          deleted_at    timestamptz
        )
        """
    )
    op.execute(
        """
        CREATE TABLE sessions (
          id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token_hash  char(64) NOT NULL UNIQUE,
          user_agent  text,
          created_at  timestamptz NOT NULL DEFAULT now(),
          expires_at  timestamptz NOT NULL
        )
        """
    )
    op.execute("CREATE INDEX ix_sessions_user_id ON sessions(user_id)")


def downgrade() -> None:
    op.execute("DROP TABLE sessions")
    op.execute("DROP TABLE users")

"""budget range and currency (phase 7)

Revision ID: 0005
Revises: 0004
"""

from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None

CURRENCIES = "'EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD', 'JPY', 'SEK', 'NOK', 'DKK', 'PLN'"


def upgrade() -> None:
    op.execute(
        f"""
        ALTER TABLE groups RENAME COLUMN max_budget_euros TO budget_max;
        ALTER TABLE groups DROP CONSTRAINT groups_budget_range;
        ALTER TABLE groups ADD COLUMN budget_min integer;
        ALTER TABLE groups ADD COLUMN currency varchar(3) NOT NULL DEFAULT 'EUR';
        ALTER TABLE groups ADD CONSTRAINT groups_budget_max_range
          CHECK (budget_max BETWEEN 1 AND 100000);
        ALTER TABLE groups ADD CONSTRAINT groups_budget_min_range
          CHECK (budget_min BETWEEN 1 AND 100000);
        ALTER TABLE groups ADD CONSTRAINT groups_budget_order
          CHECK (budget_min <= budget_max);
        ALTER TABLE groups ADD CONSTRAINT groups_currency CHECK (currency IN ({CURRENCIES}));
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE groups DROP CONSTRAINT groups_currency;
        ALTER TABLE groups DROP CONSTRAINT groups_budget_order;
        ALTER TABLE groups DROP CONSTRAINT groups_budget_min_range;
        ALTER TABLE groups DROP CONSTRAINT groups_budget_max_range;
        ALTER TABLE groups DROP COLUMN currency;
        ALTER TABLE groups DROP COLUMN budget_min;
        UPDATE groups SET budget_max = NULL WHERE budget_max > 1000;
        ALTER TABLE groups RENAME COLUMN budget_max TO max_budget_euros;
        ALTER TABLE groups ADD CONSTRAINT groups_budget_range
          CHECK (max_budget_euros BETWEEN 1 AND 1000);
        """
    )

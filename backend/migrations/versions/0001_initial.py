"""Create utility bills and reminders.

Revision ID: 0001
Revises:
"""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "utility_bills",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), nullable=True),
        sa.Column("utility_type", sa.String(20), nullable=False),
        sa.Column("provider_name", sa.String(160), nullable=False),
        sa.Column("consumer_number", sa.String(100), nullable=True),
        sa.Column("billing_month", sa.String(7), nullable=False),
        sa.Column("billing_period_start", sa.Date(), nullable=True),
        sa.Column("billing_period_end", sa.Date(), nullable=True),
        sa.Column("issue_date", sa.Date(), nullable=True),
        sa.Column("due_date", sa.Date(), nullable=False),
        sa.Column("amount_minor", sa.Integer(), nullable=False),
        sa.Column("units_consumed", sa.Numeric(14, 3), nullable=True),
        sa.Column("previous_reading", sa.Numeric(14, 3), nullable=True),
        sa.Column("current_reading", sa.Numeric(14, 3), nullable=True),
        sa.Column("payment_state", sa.String(10), nullable=False),
        sa.Column("payment_date", sa.Date(), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("amount_minor > 0", name="ck_bill_amount_positive"),
        sa.CheckConstraint("utility_type IN ('electricity','gas','water','internet','mobile','other')", name="ck_bill_type"),
        sa.CheckConstraint("payment_state IN ('paid','unpaid')", name="ck_bill_payment_state"),
    )
    for column in ("user_id", "utility_type", "billing_month", "due_date", "payment_state"):
        op.create_index(f"ix_utility_bills_{column}", "utility_bills", [column])
    op.create_table(
        "bill_reminders",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), nullable=True),
        sa.Column("bill_id", sa.Integer(), sa.ForeignKey("utility_bills.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("reminder_date", sa.Date(), nullable=False),
        sa.Column("is_completed", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    for column in ("user_id", "bill_id", "reminder_date"):
        op.create_index(f"ix_bill_reminders_{column}", "bill_reminders", [column])


def downgrade():
    op.drop_table("bill_reminders")
    op.drop_table("utility_bills")

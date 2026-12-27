from datetime import date, datetime, timezone
from decimal import Decimal

from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class UtilityBill(Base):
    __tablename__ = "utility_bills"
    __table_args__ = (
        CheckConstraint("amount_minor > 0", name="ck_bill_amount_positive"),
        CheckConstraint("utility_type IN ('electricity','gas','water','internet','mobile','other')", name="ck_bill_type"),
        CheckConstraint("payment_state IN ('paid','unpaid')", name="ck_bill_payment_state"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(Integer, index=True)
    utility_type: Mapped[str] = mapped_column(String(20), index=True)
    provider_name: Mapped[str] = mapped_column(String(160))
    consumer_number: Mapped[str | None] = mapped_column(String(100))
    billing_month: Mapped[str] = mapped_column(String(7), index=True)
    billing_period_start: Mapped[date | None] = mapped_column(Date)
    billing_period_end: Mapped[date | None] = mapped_column(Date)
    issue_date: Mapped[date | None] = mapped_column(Date)
    due_date: Mapped[date] = mapped_column(Date, index=True)
    amount_minor: Mapped[int] = mapped_column(Integer)
    units_consumed: Mapped[Decimal | None] = mapped_column(Numeric(14, 3))
    previous_reading: Mapped[Decimal | None] = mapped_column(Numeric(14, 3))
    current_reading: Mapped[Decimal | None] = mapped_column(Numeric(14, 3))
    payment_state: Mapped[str] = mapped_column(String(10), default="unpaid", index=True)
    payment_date: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    reminders: Mapped[list["BillReminder"]] = relationship(back_populates="bill", passive_deletes=True)

    @property
    def amount(self) -> Decimal:
        return Decimal(self.amount_minor) / 100

    @property
    def status(self) -> str:
        if self.payment_state == "paid":
            return "paid"
        return "overdue" if self.due_date < date.today() else "unpaid"


class BillReminder(Base):
    __tablename__ = "bill_reminders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(Integer, index=True)
    bill_id: Mapped[int | None] = mapped_column(ForeignKey("utility_bills.id", ondelete="SET NULL"), index=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(Text)
    reminder_date: Mapped[date] = mapped_column(Date, index=True)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    bill: Mapped[UtilityBill | None] = relationship(back_populates="reminders")

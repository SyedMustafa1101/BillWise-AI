from datetime import date, datetime
from decimal import Decimal
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class UtilityType(str, Enum):
    electricity = "electricity"
    gas = "gas"
    water = "water"
    internet = "internet"
    mobile = "mobile"
    other = "other"


class BillStatus(str, Enum):
    paid = "paid"
    unpaid = "unpaid"
    overdue = "overdue"


Measurement = Annotated[Decimal, Field(ge=0, max_digits=14, decimal_places=3, allow_inf_nan=False)]
Money = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2, allow_inf_nan=False)]


class BillWrite(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    utility_type: UtilityType
    provider_name: Annotated[str, Field(min_length=1, max_length=160)]
    consumer_number: Annotated[str, Field(max_length=100)] | None = None
    billing_month: str
    billing_period_start: date | None = None
    billing_period_end: date | None = None
    issue_date: date | None = None
    due_date: date
    amount: Money
    units_consumed: Measurement | None = None
    previous_reading: Measurement | None = None
    current_reading: Measurement | None = None
    status: BillStatus = BillStatus.unpaid
    payment_date: date | None = None
    notes: Annotated[str, Field(max_length=4000)] | None = None

    @field_validator("billing_month")
    @classmethod
    def valid_month(cls, value: str) -> str:
        if len(value) != 7 or value[4] != "-" or not value[:4].isdigit() or not value[5:].isdigit():
            raise ValueError("Use YYYY-MM for the billing month")
        try:
            date.fromisoformat(value + "-01")
        except ValueError as exc:
            raise ValueError("Invalid billing month") from exc
        return value

    @model_validator(mode="after")
    def validate_dates(self):
        if self.billing_period_start and self.billing_period_end and self.billing_period_start > self.billing_period_end:
            raise ValueError("Billing period start must precede its end")
        if self.issue_date and self.issue_date > self.due_date:
            raise ValueError("Issue date cannot follow the due date")
        if self.status == BillStatus.overdue and self.due_date >= date.today():
            raise ValueError("An overdue bill must have a past due date")
        if self.payment_date and self.status != BillStatus.paid:
            raise ValueError("Payment date requires paid status")
        if self.payment_date and self.payment_date > date.today():
            raise ValueError("Payment date cannot be in the future")
        return self


class BillRead(BillWrite):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int | None
    created_at: datetime
    updated_at: datetime


class BillPage(BaseModel):
    items: list[BillRead]
    total: int
    page: int
    page_size: int


class BillSummary(BaseModel):
    total_bills: int
    paid_amount: Decimal
    unpaid_amount: Decimal
    overdue_amount: Decimal


class ReminderWrite(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    bill_id: int | None = Field(default=None, gt=0)
    title: Annotated[str, Field(min_length=1, max_length=160)]
    description: Annotated[str, Field(max_length=4000)] | None = None
    reminder_date: date
    is_completed: bool = False


class ReminderRead(ReminderWrite):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int | None
    created_at: datetime

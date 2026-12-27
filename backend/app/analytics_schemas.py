from decimal import Decimal
from typing import Literal

from pydantic import BaseModel

from app.schemas import BillRead, UtilityType


class Metrics(BaseModel):
    bill_count: int
    billed_amount: Decimal
    paid_amount: Decimal
    unpaid_amount: Decimal
    overdue_amount: Decimal
    electricity_kwh: Decimal | None
    reading_count: int


class PeriodPoint(Metrics):
    period: str


class CategoryPoint(Metrics):
    category: UtilityType


class AnalyticsOverview(Metrics):
    first_month: str | None
    last_month: str | None
    observed_months: int
    recent: list[BillRead]


class Comparison(BaseModel):
    period: Literal["month", "year"]
    current_label: str | None
    previous_label: str | None
    current: PeriodPoint | None
    previous: PeriodPoint | None
    change: Decimal | None
    change_percent: Decimal | None
    reason: str | None


class ConsumptionPoint(BaseModel):
    period: str
    electricity_kwh: Decimal
    reading_count: int

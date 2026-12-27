import csv
import io
from typing import Annotated, Literal

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.api.bills import Db
from app.schemas import BillRead
from app.analytics_schemas import AnalyticsOverview, CategoryPoint, Comparison, ConsumptionPoint, PeriodPoint
from app.services import analytics

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/overview", response_model=AnalyticsOverview)
def overview(db: Db, start: str | None = None, end: str | None = None):
    result = analytics.overview(db, start, end)
    result["recent"] = [BillRead.model_validate(bill) for bill in result["recent"]]
    return result


@router.get("/monthly", response_model=list[PeriodPoint])
def monthly(db: Db, start: str | None = None, end: str | None = None):
    return analytics.monthly(db, start, end)


@router.get("/yearly", response_model=list[PeriodPoint])
def yearly(db: Db, start: str | None = None, end: str | None = None):
    return analytics.yearly(db, start, end)


@router.get("/categories", response_model=list[CategoryPoint])
def categories(db: Db, start: str | None = None, end: str | None = None):
    return analytics.categories(db, start, end)


@router.get("/comparison", response_model=Comparison)
def comparison(db: Db, period: Literal["month", "year"] = "month", anchor: str | None = None):
    return analytics.comparison(db, period, anchor)


@router.get("/consumption", response_model=list[ConsumptionPoint])
def consumption(db: Db, start: str | None = None, end: str | None = None):
    return analytics.consumption(db, start, end)


@router.get("/export.csv")
def export(db: Db, start: str | None = None, end: str | None = None):
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(["billing_month", "bill_count", "billed_pkr", "paid_pkr", "unpaid_pkr", "overdue_pkr",
                     "electricity_kwh", "electricity_reading_count"])
    for row in analytics.monthly(db, start, end):
        writer.writerow([row["period"], row["bill_count"], row["billed_amount"], row["paid_amount"],
                         row["unpaid_amount"], row["overdue_amount"],
                         row["electricity_kwh"] if row["electricity_kwh"] is not None else "", row["reading_count"]])
    return StreamingResponse(iter([output.getvalue()]), media_type="text/csv",
                             headers={"Content-Disposition": 'attachment; filename="billwise-monthly-report.csv"'})

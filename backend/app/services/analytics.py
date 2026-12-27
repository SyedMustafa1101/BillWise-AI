from datetime import date
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import and_, case, func, select
from sqlalchemy.orm import Session

from app.db.models import UtilityBill


def money(minor: int) -> Decimal:
    return Decimal(minor) / 100


def month_bounds(start: str | None, end: str | None) -> list:
    for value in (start, end):
        if value:
            try:
                if len(value) != 7 or date.fromisoformat(value + "-01").strftime("%Y-%m") != value:
                    raise ValueError
            except ValueError:
                raise HTTPException(422, "Use valid YYYY-MM dates") from None
    if start and end and start > end:
        raise HTTPException(422, "Start month must not follow end month")
    return ([UtilityBill.billing_month >= start] if start else []) + ([UtilityBill.billing_month <= end] if end else [])


def aggregates():
    paid = UtilityBill.payment_state == "paid"
    overdue = and_(UtilityBill.payment_state == "unpaid", UtilityBill.due_date < date.today())
    unpaid = and_(UtilityBill.payment_state == "unpaid", UtilityBill.due_date >= date.today())
    electricity = and_(UtilityBill.utility_type == "electricity", UtilityBill.units_consumed.is_not(None))
    return [
        func.count(UtilityBill.id).label("bill_count"),
        func.coalesce(func.sum(UtilityBill.amount_minor), 0).label("total"),
        func.coalesce(func.sum(case((paid, UtilityBill.amount_minor), else_=0)), 0).label("paid"),
        func.coalesce(func.sum(case((unpaid, UtilityBill.amount_minor), else_=0)), 0).label("unpaid"),
        func.coalesce(func.sum(case((overdue, UtilityBill.amount_minor), else_=0)), 0).label("overdue"),
        func.sum(case((electricity, UtilityBill.units_consumed), else_=None)).label("electricity"),
        func.count(case((electricity, 1), else_=None)).label("reading_count"),
    ]


def metrics(row) -> dict:
    return {
        "bill_count": row.bill_count, "billed_amount": money(row.total),
        "paid_amount": money(row.paid), "unpaid_amount": money(row.unpaid),
        "overdue_amount": money(row.overdue),
        "electricity_kwh": Decimal(str(row.electricity)).quantize(Decimal("0.001")) if row.electricity is not None else None,
        "reading_count": row.reading_count,
    }


def grouped(db: Session, group, conditions: list) -> list[tuple[str, dict]]:
    rows = db.execute(select(group.label("period"), *aggregates()).where(*conditions).group_by(group).order_by(group)).all()
    return [(row.period, metrics(row)) for row in rows]


def monthly(db: Session, start: str | None, end: str | None) -> list[dict]:
    return [{"period": period, **values} for period, values in grouped(db, UtilityBill.billing_month, month_bounds(start, end))]


def yearly(db: Session, start: str | None, end: str | None) -> list[dict]:
    year = func.substr(UtilityBill.billing_month, 1, 4)
    return [{"period": period, **values} for period, values in grouped(db, year, month_bounds(start, end))]


def categories(db: Session, start: str | None, end: str | None) -> list[dict]:
    return [{"category": period, **values} for period, values in grouped(db, UtilityBill.utility_type, month_bounds(start, end))]


def overview(db: Session, start: str | None, end: str | None) -> dict:
    conditions = month_bounds(start, end)
    row = db.execute(select(*aggregates()).where(*conditions)).one()
    first, last, count = db.execute(select(
        func.min(UtilityBill.billing_month), func.max(UtilityBill.billing_month),
        func.count(func.distinct(UtilityBill.billing_month)),
    ).where(*conditions)).one()
    recent = db.scalars(select(UtilityBill).where(*conditions).order_by(
        UtilityBill.billing_month.desc(), UtilityBill.id.desc()
    ).limit(5)).all()
    return {**metrics(row), "first_month": first, "last_month": last, "observed_months": count, "recent": recent}


def comparison(db: Session, period: str, anchor: str | None) -> dict:
    if anchor:
        month_bounds(anchor, anchor)
    else:
        anchor = db.scalar(select(func.max(UtilityBill.billing_month)))
    if not anchor:
        return {"period": period, "current_label": None, "previous_label": None, "current": None,
                "previous": None, "change": None, "change_percent": None, "reason": "No recorded bills."}
    year, month = map(int, anchor.split("-"))
    if period == "month":
        current_label = anchor
        previous_label = f"{year - 1:04d}-12" if month == 1 else f"{year:04d}-{month - 1:02d}"
        if year == 1 and month == 1:
            previous_label = None
        current_rows = monthly(db, anchor, anchor)
        previous_rows = monthly(db, previous_label, previous_label) if previous_label else []
        current = current_rows[0] if current_rows else None
        previous = previous_rows[0] if previous_rows else None
        sufficient = bool(current and previous)
        reason = None if sufficient else "Both months need recorded bills."
    else:
        current_label = str(year)
        previous_label = str(year - 1) if year > 1 else None
        current_rows = monthly(db, f"{year:04d}-01", f"{year:04d}-12")
        previous_rows = monthly(db, f"{year-1:04d}-01", f"{year-1:04d}-12") if year > 1 else []
        def sum_year(rows):
            if not rows:
                return None
            return {"period": rows[0]["period"][:4], **{
                key: sum(row[key] for row in rows) for key in
                ("bill_count", "billed_amount", "paid_amount", "unpaid_amount", "overdue_amount", "reading_count")
            }, "electricity_kwh": sum(row["electricity_kwh"] for row in rows if row["electricity_kwh"] is not None)
                if any(row["electricity_kwh"] is not None for row in rows) else None}
        current, previous = sum_year(current_rows), sum_year(previous_rows)
        sufficient = len(current_rows) == 12 and len(previous_rows) == 12
        reason = None if sufficient else "Year-over-year comparison requires records in all 12 months of both years."
    change = current["paid_amount"] - previous["paid_amount"] if sufficient else None
    percent = (change / previous["paid_amount"] * 100).quantize(Decimal("0.01")) if sufficient and previous["paid_amount"] else None
    return {"period": period, "current_label": current_label, "previous_label": previous_label,
            "current": current, "previous": previous, "change": change, "change_percent": percent, "reason": reason}


def consumption(db: Session, start: str | None, end: str | None) -> list[dict]:
    conditions = month_bounds(start, end) + [
        UtilityBill.utility_type == "electricity", UtilityBill.units_consumed.is_not(None)
    ]
    rows = db.execute(select(UtilityBill.billing_month, func.sum(UtilityBill.units_consumed), func.count())
                      .where(*conditions).group_by(UtilityBill.billing_month).order_by(UtilityBill.billing_month)).all()
    return [{"period": month, "electricity_kwh": Decimal(str(kwh)).quantize(Decimal("0.001")), "reading_count": count}
            for month, kwh, count in rows]

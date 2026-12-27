from datetime import date
from decimal import Decimal
from typing import Literal

from fastapi import HTTPException
from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session

from app.db.models import BillReminder, UtilityBill
from app.schemas import BillStatus, BillWrite, ReminderWrite, UtilityType


def get_bill(db: Session, bill_id: int) -> UtilityBill:
    bill = db.get(UtilityBill, bill_id)
    if bill is None:
        raise HTTPException(404, "Bill not found")
    return bill


def apply_bill(bill: UtilityBill, data: BillWrite) -> None:
    values = data.model_dump(exclude={"amount", "status"})
    for key, value in values.items():
        setattr(bill, key, value.value if isinstance(value, UtilityType) else value)
    bill.amount_minor = int(data.amount * 100)
    bill.payment_state = "paid" if data.status == BillStatus.paid else "unpaid"


def save_bill(db: Session, data: BillWrite, bill_id: int | None = None) -> UtilityBill:
    bill = get_bill(db, bill_id) if bill_id is not None else UtilityBill()
    apply_bill(bill, data)
    db.add(bill)
    db.commit()
    db.refresh(bill)
    return bill


def list_bills(
    db: Session, page: int, page_size: int, utility_type: UtilityType | None,
    billing_month: str | None, status: BillStatus | None, search: str | None,
    sort_by: Literal["billing_month", "due_date"], sort_order: Literal["asc", "desc"],
) -> dict:
    conditions = []
    if utility_type:
        conditions.append(UtilityBill.utility_type == utility_type.value)
    if billing_month:
        conditions.append(UtilityBill.billing_month == billing_month)
    if status == BillStatus.paid:
        conditions.append(UtilityBill.payment_state == "paid")
    elif status == BillStatus.overdue:
        conditions.extend([UtilityBill.payment_state == "unpaid", UtilityBill.due_date < date.today()])
    elif status == BillStatus.unpaid:
        conditions.extend([UtilityBill.payment_state == "unpaid", UtilityBill.due_date >= date.today()])
    if search:
        conditions.append(or_(UtilityBill.provider_name.icontains(search, autoescape=True),
                              UtilityBill.consumer_number.icontains(search, autoescape=True)))
    total = db.scalar(select(func.count()).select_from(UtilityBill).where(*conditions)) or 0
    column = getattr(UtilityBill, sort_by)
    order = column.asc() if sort_order == "asc" else column.desc()
    items = db.scalars(select(UtilityBill).where(*conditions).order_by(order, UtilityBill.id.desc())
                       .offset((page - 1) * page_size).limit(page_size)).all()
    return {"items": items, "total": total, "page": page, "page_size": page_size}


def bill_summary(db: Session) -> dict:
    paid = UtilityBill.payment_state == "paid"
    overdue = (UtilityBill.payment_state == "unpaid") & (UtilityBill.due_date < date.today())
    unpaid = (UtilityBill.payment_state == "unpaid") & (UtilityBill.due_date >= date.today())
    amounts = db.execute(select(
        func.count(UtilityBill.id),
        func.coalesce(func.sum(case((paid, UtilityBill.amount_minor), else_=0)), 0),
        func.coalesce(func.sum(case((unpaid, UtilityBill.amount_minor), else_=0)), 0),
        func.coalesce(func.sum(case((overdue, UtilityBill.amount_minor), else_=0)), 0),
    )).one()
    return {"total_bills": amounts[0], "paid_amount": Decimal(amounts[1]) / 100,
            "unpaid_amount": Decimal(amounts[2]) / 100, "overdue_amount": Decimal(amounts[3]) / 100}


def get_reminder(db: Session, reminder_id: int) -> BillReminder:
    reminder = db.get(BillReminder, reminder_id)
    if reminder is None:
        raise HTTPException(404, "Reminder not found")
    return reminder


def save_reminder(db: Session, data: ReminderWrite, reminder_id: int | None = None) -> BillReminder:
    if data.bill_id is not None:
        get_bill(db, data.bill_id)
    reminder = get_reminder(db, reminder_id) if reminder_id is not None else BillReminder()
    for key, value in data.model_dump().items():
        setattr(reminder, key, value)
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder

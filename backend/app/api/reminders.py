from typing import Annotated

from fastapi import APIRouter, Depends, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import BillReminder
from app.db.session import get_db
from app.schemas import ReminderRead, ReminderWrite
from app.services import bills as service

router = APIRouter(prefix="/reminders", tags=["reminders"])
Db = Annotated[Session, Depends(get_db)]


@router.post("", response_model=ReminderRead, status_code=201)
def create_reminder(data: ReminderWrite, db: Db):
    return service.save_reminder(db, data)


@router.get("", response_model=list[ReminderRead])
def list_reminders(db: Db):
    return db.scalars(select(BillReminder).order_by(BillReminder.reminder_date, BillReminder.id)).all()


@router.put("/{reminder_id}", response_model=ReminderRead)
def update_reminder(reminder_id: int, data: ReminderWrite, db: Db):
    return service.save_reminder(db, data, reminder_id)


@router.delete("/{reminder_id}", status_code=204)
def delete_reminder(reminder_id: int, db: Db):
    db.delete(service.get_reminder(db, reminder_id))
    db.commit()
    return Response(status_code=204)

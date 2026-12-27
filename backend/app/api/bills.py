from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas import BillPage, BillRead, BillStatus, BillSummary, BillWrite, UtilityType
from app.services import bills as service

router = APIRouter(prefix="/bills", tags=["bills"])
Db = Annotated[Session, Depends(get_db)]


@router.post("", response_model=BillRead, status_code=201)
def create_bill(data: BillWrite, db: Db):
    return service.save_bill(db, data)


@router.get("", response_model=BillPage)
def list_bills(
    db: Db, page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
    utility_type: UtilityType | None = None,
    billing_month: Annotated[str | None, Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")] = None,
    status: BillStatus | None = None,
    search: Annotated[str | None, Query(max_length=160)] = None,
    sort_by: Literal["billing_month", "due_date"] = "billing_month",
    sort_order: Literal["asc", "desc"] = "desc",
):
    return service.list_bills(db, page, page_size, utility_type, billing_month, status, search, sort_by, sort_order)


@router.get("/summary", response_model=BillSummary)
def summary(db: Db):
    return service.bill_summary(db)


@router.get("/categories", response_model=list[UtilityType])
def categories():
    return list(UtilityType)


@router.get("/{bill_id}", response_model=BillRead)
def retrieve_bill(bill_id: int, db: Db):
    return service.get_bill(db, bill_id)


@router.put("/{bill_id}", response_model=BillRead)
def update_bill(bill_id: int, data: BillWrite, db: Db):
    return service.save_bill(db, data, bill_id)


@router.delete("/{bill_id}", status_code=204)
def delete_bill(bill_id: int, db: Db):
    db.delete(service.get_bill(db, bill_id))
    db.commit()
    return Response(status_code=204)

from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import inspect, text

from app.db.session import make_engine
from app.main import create_app


@pytest.fixture
def client(tmp_path):
    engine = make_engine(f"sqlite:///{(tmp_path / 'test.db').as_posix()}")
    with TestClient(create_app(engine)) as test_client:
        yield test_client, engine
    engine.dispose()


def bill(**overrides):
    return {
        "utility_type": "electricity", "provider_name": "Test provider",
        "billing_month": "2026-04", "due_date": (date.today() + timedelta(days=5)).isoformat(),
        "amount": "1234.56", **overrides,
    }


def test_migrations_and_health(client):
    http, engine = client
    assert {"utility_bills", "bill_reminders", "alembic_version"} <= set(inspect(engine).get_table_names())
    assert http.get("/api/v1/health").status_code == 200
    with engine.connect() as connection:
        assert connection.execute(text("PRAGMA foreign_keys")).scalar() == 1


def test_bill_crud_and_exact_money(client):
    http, _ = client
    response = http.post("/api/bills", json=bill())
    assert response.status_code == 201, response.text
    created = response.json()
    assert created["amount"] == "1234.56"
    bill_id = created["id"]
    assert http.get(f"/api/bills/{bill_id}").json()["id"] == bill_id
    updated = http.put(f"/api/bills/{bill_id}", json=bill(amount="2000.01", status="paid"))
    assert updated.status_code == 200, updated.text
    assert updated.json()["status"] == "paid"
    assert updated.json()["amount"] == "2000.01"
    assert http.delete(f"/api/bills/{bill_id}").status_code == 204
    assert http.get(f"/api/bills/{bill_id}").status_code == 404
    assert http.put(f"/api/bills/{bill_id}", json=bill()).status_code == 404
    assert http.delete(f"/api/bills/{bill_id}").status_code == 404


@pytest.mark.parametrize("override", [
    {"amount": "0"}, {"amount": "-1"}, {"amount": "1.001"}, {"amount": "NaN"},
    {"utility_type": "coal"}, {"due_date": "2026-02-30"}, {"billing_month": "2026-13"},
    {"provider_name": "  "}, {"units_consumed": "-1"},
    {"billing_period_start": "2026-04-20", "billing_period_end": "2026-04-01"},
    {"payment_date": "2020-01-01", "status": "unpaid"},
    {"status": "overdue"}, {"user_id": 1},
])
def test_invalid_bills(client, override):
    http, _ = client
    assert http.post("/api/bills", json=bill(**override)).status_code == 422


def test_filter_sort_pagination_and_summary(client):
    http, _ = client
    past = (date.today() - timedelta(days=1)).isoformat()
    for data in [
        bill(amount="10.01", status="paid", due_date=past),
        bill(amount="20.02", due_date=past, utility_type="gas", billing_month="2026-05"),
        bill(amount="30.03", provider_name="Other net", utility_type="internet"),
    ]:
        assert http.post("/api/bills", json=data).status_code == 201
    page = http.get("/api/bills", params={"page_size": 1, "page": 1, "sort_by": "billing_month"}).json()
    assert page["total"] == 3 and len(page["items"]) == 1
    assert page["items"][0]["billing_month"] == "2026-05"
    assert http.get("/api/bills", params={"status": "overdue"}).json()["total"] == 1
    assert http.get("/api/bills", params={"status": "unpaid"}).json()["total"] == 1
    assert http.get("/api/bills", params={"utility_type": "gas", "billing_month": "2026-05"}).json()["total"] == 1
    assert http.get("/api/bills", params={"search": "Other net"}).json()["total"] == 1
    assert http.get("/api/bills", params={"page": 0}).status_code == 422
    assert http.get("/api/bills/summary").json() == {
        "total_bills": 3, "paid_amount": "10.01", "unpaid_amount": "30.03", "overdue_amount": "20.02",
    }
    assert set(http.get("/api/bills/categories").json()) == {"electricity", "gas", "water", "internet", "mobile", "other"}


def test_reminder_lifecycle_and_bill_deletion(client):
    http, _ = client
    bill_id = http.post("/api/bills", json=bill()).json()["id"]
    reminder = {"title": "Pay bill", "reminder_date": date.today().isoformat(), "bill_id": bill_id}
    created = http.post("/api/reminders", json=reminder)
    assert created.status_code == 201
    reminder_id = created.json()["id"]
    assert http.post("/api/reminders", json={**reminder, "bill_id": 99999}).status_code == 404
    assert http.delete(f"/api/bills/{bill_id}").status_code == 204
    listed = http.get("/api/reminders").json()
    assert len(listed) == 1 and listed[0]["bill_id"] is None
    updated = http.put(f"/api/reminders/{reminder_id}", json={**reminder, "bill_id": None, "is_completed": True})
    assert updated.status_code == 200 and updated.json()["is_completed"]
    assert http.delete(f"/api/reminders/{reminder_id}").status_code == 204
    assert http.get("/api/reminders").json() == []
    assert http.delete(f"/api/reminders/{reminder_id}").status_code == 404


def test_empty_summary_and_persistence(client):
    http, engine = client
    assert http.get("/api/bills/summary").json() == {
        "total_bills": 0, "paid_amount": "0", "unpaid_amount": "0", "overdue_amount": "0",
    }
    assert http.post("/api/bills", json=bill()).status_code == 201
    with TestClient(create_app(engine)) as reopened:
        assert reopened.get("/api/bills").json()["total"] == 1

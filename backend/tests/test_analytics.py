from datetime import date, timedelta
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.db.models import UtilityBill
from app.db.session import make_engine
from app.main import create_app


@pytest.fixture
def client(tmp_path):
    engine = make_engine(f"sqlite:///{(tmp_path / 'analytics.db').as_posix()}")
    with TestClient(create_app(engine)) as http:
        yield http, engine
    engine.dispose()


def add(http, month, amount, status="paid", utility="electricity", units=None, due=None):
    response = http.post("/api/bills", json={
        "utility_type": utility, "provider_name": "Test provider", "billing_month": month,
        "amount": amount, "status": status, "units_consumed": units,
        "due_date": (due or date.today()).isoformat(),
    })
    assert response.status_code == 201, response.text


def amount(value):
    return Decimal(str(value))


def test_empty_and_invalid_ranges(client):
    http, _ = client
    overview = http.get("/api/analytics/overview").json()
    assert overview["bill_count"] == 0 and overview["electricity_kwh"] is None
    assert overview["recent"] == [] and overview["first_month"] is None
    for endpoint in ("monthly", "yearly", "categories", "consumption"):
        assert http.get("/api/analytics/" + endpoint).json() == []
        assert http.get("/api/analytics/" + endpoint, params={"start": "2024-13"}).status_code == 422
    assert http.get("/api/analytics/monthly", params={"start": "2025-01", "end": "2024-12"}).status_code == 422
    assert http.get("/api/analytics/comparison").json()["change"] is None


def test_aggregates_statuses_and_missing_consumption(client):
    http, _ = client
    add(http, "2024-01", "100.01", units="0")
    add(http, "2024-01", "200.02", "unpaid", "gas", "99", date.today() - timedelta(days=1))
    add(http, "2024-02", "300.03", "unpaid", "internet")
    add(http, "2025-01", "400.04", units="12.125")
    monthly = http.get("/api/analytics/monthly").json()
    assert [row["period"] for row in monthly] == ["2024-01", "2024-02", "2025-01"]
    assert amount(monthly[0]["paid_amount"]) == Decimal("100.01")
    assert amount(monthly[0]["overdue_amount"]) == Decimal("200.02")
    assert amount(monthly[0]["electricity_kwh"]) == 0 and monthly[0]["reading_count"] == 1
    assert monthly[1]["electricity_kwh"] is None
    assert amount(monthly[1]["unpaid_amount"]) == Decimal("300.03")
    yearly = http.get("/api/analytics/yearly").json()
    assert [r["period"] for r in yearly] == ["2024", "2025"]
    assert amount(yearly[0]["billed_amount"]) == Decimal("600.06")
    categories = {r["category"]: r for r in http.get("/api/analytics/categories").json()}
    assert amount(categories["gas"]["paid_amount"]) == 0
    assert categories["gas"]["electricity_kwh"] is None
    consumption = http.get("/api/analytics/consumption").json()
    assert [r["period"] for r in consumption] == ["2024-01", "2025-01"]
    assert amount(consumption[1]["electricity_kwh"]) == Decimal("12.125")
    filtered = http.get("/api/analytics/overview", params={"start": "2024-02", "end": "2024-02"}).json()
    assert filtered["bill_count"] == 1 and amount(filtered["paid_amount"]) == 0


def test_comparison_and_zero_denominator(client):
    http, _ = client
    add(http, "2024-01", "100", "unpaid")
    add(http, "2024-02", "150")
    result = http.get("/api/analytics/comparison", params={"period": "month", "anchor": "2024-02"}).json()
    assert amount(result["change"]) == 150 and result["change_percent"] is None
    missing = http.get("/api/analytics/comparison", params={"period": "month", "anchor": "2024-04"}).json()
    assert missing["change"] is None and missing["reason"]
    yearly = http.get("/api/analytics/comparison", params={"period": "year", "anchor": "2024-02"}).json()
    assert yearly["change"] is None and yearly["reason"]


def test_complete_year_comparison(client):
    http, engine = client
    with Session(engine) as db:
        for year, minor in ((2023, 100), (2024, 125)):
            for month in range(1, 13):
                db.add(UtilityBill(utility_type="electricity", provider_name="Test", billing_month=f"{year}-{month:02d}",
                                   amount_minor=minor, due_date=date.today(), payment_state="paid"))
        db.commit()
    result = http.get("/api/analytics/comparison", params={"period": "year", "anchor": "2024-12"}).json()
    assert amount(result["change"]) == 3 and amount(result["change_percent"]) == 25


def test_csv_is_monthly_and_excludes_private_fields(client):
    http, _ = client
    add(http, "2024-01", "12.34", units=None)
    response = http.get("/api/analytics/export.csv")
    assert response.status_code == 200 and "attachment" in response.headers["content-disposition"]
    assert "12.34" in response.text and "Test provider" not in response.text
    assert "electricity_kwh" in response.text

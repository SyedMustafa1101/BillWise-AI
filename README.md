# BillWise AI

BillWise AI is a university utility expense management website. Phase 2 provides local bill storage and reminder management. Analytics and ML are planned for later phases.

## Prerequisites

- Node.js 22.12 or newer and npm
- Python 3.13 (used for Phase 1 verification)

Run commands from the project root unless shown otherwise. The examples below use PowerShell on Windows.

## Backend setup and run

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
# Optional local configuration
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The health endpoint is [http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health). Interactive API documentation is at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs). The `.env` copy is optional because local defaults are built in. Edit `BILLWISE_CORS_ORIGINS` as a JSON list if the frontend origin changes.

## Frontend setup and run

Open a second terminal at the project root.

```powershell
Set-Location frontend
npm.cmd ci
# Optional local configuration
Copy-Item .env.example .env
npm.cmd run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite proxies `/api` to the local backend on port 8000. Workspace settings shows the health status and offers a connection recheck. `VITE_API_BASE_URL` can override the default `/api/v1` path. Use only public configuration in `VITE_` variables.

On macOS or Linux, use `python3 -m venv .venv`, `.venv/bin/python` and `npm` in place of the Windows commands. Copy optional environment examples with `cp`.

## Verification

From `backend` run

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

From `frontend` run

```powershell
npm.cmd run typecheck
npm.cmd run build
```

Local `.env` files, dependencies, virtual environments and build outputs are ignored by Git. Never commit credentials or personal bills. See the four project planning documents for the roadmap and decisions.


## Phase 2 database

The local SQLite database is created at `backend/data/billwise.db` on startup. Override it with `BILLWISE_DATABASE_URL` in `backend/.env`, using an absolute SQLite URL such as `sqlite:///C:/path/to/billwise.db`. Keep database files private and backed up. The API is intended for a local single-user workspace. There is no authentication or user isolation yet.

Startup runs Alembic upgrades to the latest revision automatically. From `backend`, you can also initialize or upgrade explicitly

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m alembic current
```

Back up the database before schema changes. For future schema changes, update the SQLAlchemy models, generate a revision with `python -m alembic revision --autogenerate -m "describe change"` using the virtual environment, and review the generated migration before upgrading. Do not downgrade a database containing records without a backup.

### Schema

- `utility_bills` stores a nullable future `user_id`, category, provider, optional consumer number, YYYY-MM billing month, optional billing period and issue dates, due date, amount in integer paisa, optional consumption and meter readings, payment state, optional payment date and notes, and creation/update timestamps.
- `bill_reminders` stores a nullable future `user_id`, optional bill ID, title, description, reminder date, completion flag and creation timestamp. Deleting a bill sets linked reminder bill IDs to null. Reminders remain available.
- Supported categories are electricity, gas, water, internet, mobile and other. Amounts use PKR with two decimal places. API monetary values are decimal strings.
- Paid bills remain paid. An unpaid bill becomes overdue when its due date is before the server's local date. Summary amounts are disjoint. Unpaid excludes overdue. Multiple bills for the same provider and month are allowed for distinct records.
- Optional measurements remain null when unknown. A recorded zero is preserved. Timestamps are generated in UTC.

### API

The health endpoint remains at `GET /api/v1/health`. Phase 2 endpoints use the following paths.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /api/bills | Create a bill |
| GET | /api/bills | List bills |
| GET | /api/bills/{bill_id} | Read a bill |
| PUT | /api/bills/{bill_id} | Replace bill fields |
| DELETE | /api/bills/{bill_id} | Delete a bill, retaining linked reminders |
| GET | /api/bills/summary | Count bills and total paid, unpaid and overdue amounts |
| GET | /api/bills/categories | List supported categories |
| POST | /api/reminders | Create a reminder |
| GET | /api/reminders | List reminders |
| PUT | /api/reminders/{reminder_id} | Update or complete a reminder |
| DELETE | /api/reminders/{reminder_id} | Delete a reminder |

Bill list query parameters are `page` (default 1), `page_size` (1–100), `utility_type`, `billing_month`, `status`, `search`, `sort_by` (billing_month or due_date) and `sort_order` (asc or desc). Search matches provider or consumer number. The response contains items, total, page and page_size. Create returns 201, delete returns 204, missing records return 404 and invalid input returns 422. PUT uses the full write schema. See the interactive API documentation for fields.

### Tests

From `backend`, run `.\.venv\Scripts\python.exe -m pytest -q`. Tests create isolated temporary SQLite databases and never use the development database. From `frontend`, run `npm.cmd run typecheck` and `npm.cmd run build`.

## Editorial workspace and Phase 3 analytics

Home is a responsive product landing page. Use the top navigation for Bills, Analytics, Reminders and AI Insights. The workspace menu opens settings and connection information. The AI Insights page describes planned capabilities. No trained forecasts or anomaly models are running.

The frontend uses Manrope, Instrument Serif, Recharts, GSAP/ScrollTrigger and a lazy-loaded Three.js/React Three Fiber scene. The scene has a static SVG fallback and respects reduced motion. Native scrolling is retained. The functional workspace remains independent of the 3D scene.

### Analytics API

All endpoints below use GET under /api/analytics.

| Path | Result |
| --- | --- |
| /overview | Totals, observed month range and five recent bills |
| /monthly | Monthly amounts and recorded electricity kWh |
| /yearly | Yearly amounts and recorded electricity kWh |
| /categories | Totals by utility category |
| /consumption | Recorded electricity kWh by month |
| /comparison | Paid spending change for adjacent periods |
| /export.csv | Monthly aggregate report without provider or consumer identifiers |

Use optional start and end query parameters in YYYY-MM format for range endpoints. Comparison accepts period=month or year and an optional anchor=YYYY-MM. Comparisons use full adjacent calendar periods, independently of the display range. A year comparison requires records in all twelve months of each year. The percentage is unavailable when the previous amount is zero.

Amounts are PKR grouped by billing month and current payment status, not cash flow by payment date. Unpaid excludes overdue. Electricity units are interpreted as kWh only for electricity bills with a recorded value. Missing months and readings are not zero. Charts connect observed points. Use Print summary for a browser printout or Export CSV for aggregated data.

### Visual verification

Screenshots in [docs/screenshots](docs/screenshots) were captured from the production build using an isolated SQLite database containing synthetic bills. They do not show personal data. Desktop and 390-pixel mobile layouts were reviewed.

The local prototype has no authentication or user isolation. Do not expose it publicly. Public research datasets and personal bill histories remain separate as described in DECISIONS.md.

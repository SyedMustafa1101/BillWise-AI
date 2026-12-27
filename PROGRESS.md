# BillWise AI — progress

## Current phase
Phase 2 database and bill management is complete. Phase 3 awaits approval.

## Completed
- Phase 0 planning and ML strategy and Phase 1 frontend/backend foundation are complete.
- Added SQLAlchemy SQLite persistence with Alembic initialization and migrations.
- Implemented bill and reminder APIs, validation, derived overdue status, summary, filters, sorting and pagination.
- Added overview, bill list, detail, add/edit forms, delete confirmation and reminder management. Settings remains a placeholder.
- Verified the interface in a browser against an isolated database. No personal data or sample bills were inserted into the development database.

## In progress
No implementation work is in progress.

## Pending
- Obtain approval for Phase 3 historical analysis and dashboard.
- Complete later phases in PROJECT_PLAN.md after approval.
- Confirm external dataset rights before acquisition and record actual download dates.

## Files created or modified
- backend/app/db/, app/services/, app/schemas.py, app/api/bills.py, app/api/reminders.py, app/main.py and app/core/config.py.
- backend/migrations/, alembic.ini, requirements.txt, .env.example and tests/test_bills.py and tests/test_health.py.
- frontend/src/api/bills.ts, hooks/, pages/, components/Sidebar.tsx, components/Workspace.tsx, App.tsx, main.tsx and workspace.css. Updated frontend/.env.example.
- README.md, AGENTS.md, PROJECT_PLAN.md, DECISIONS.md and PROGRESS.md.

## Tests and checks
- Backend pytest: 23 passed using temporary SQLite files. Covers migrations, CRUD, validation, filtering, pagination, summary, overdue status, reminders, foreign keys and health/CORS.
- Frontend TypeScript check and production build passed.
- Browser verified overview with zero records, connected API status, bill form, list filters and empty reminders. Browser used an isolated verification database.
- Live frontend requests reached the backend successfully. Test servers were stopped.
- A Starlette test-client deprecation warning remains. No commits or pushes were made.

## Known issues
- The Starlette test client warns about its httpx integration. Review during dependency maintenance.
- Vite dependency optimization required execution outside the sandbox on this machine.
- Settings is a placeholder. Authentication and multi-user isolation remain unimplemented.
- Unpaid and overdue totals are disjoint. Overdue status is calculated using the server's local date.

## Exact next task
After Phase 3 approval, define date-range aggregation contracts and calculate monthly and yearly spending from stored bills. Add tests with isolated fixtures before building charts and reports. Do not start Phase 3 before approval.

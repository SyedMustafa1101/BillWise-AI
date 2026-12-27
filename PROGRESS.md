# BillWise AI — progress

## Current phase
Phase 1 foundation is complete. Phase 2 awaits approval. No database or ML implementation has started.

## Completed
- Phase 0 planning and ML strategy were approved. Research sources and licensing are recorded in DECISIONS.md.
- Built the React and TypeScript shell with Tailwind styling, responsive layout and health status with retry.
- Built the modular FastAPI health service with local CORS, environment settings and generic unexpected-error handling.
- Configured the Vite API proxy, dependency manifests, environment examples and setup instructions.
- Verified the live health endpoint directly and through the frontend proxy. Stopped the test servers afterward.

## In progress
No implementation work is in progress.

## Pending
- Obtain approval for Phase 2.
- Implement SQLite persistence, bill management and in-app reminders in Phase 2. Later phases remain pending in PROJECT_PLAN.md.
- Confirm external dataset rights before acquisition and record actual download dates when research begins.

## Files created or modified
- `frontend/` contains the Vite configuration, package manifest and lockfile, TypeScript configuration, environment example, HTML entry point and `src/` application, API client, components and styles.
- `backend/` contains `app/` configuration, API routes and application entry point, requirements files, environment example, pytest configuration and health tests.
- `README.md` provides setup, run and verification instructions.
- `PROJECT_PLAN.md`, `DECISIONS.md` and `PROGRESS.md` record Phase 1 completion and decisions. Existing `AGENTS.md` and `.gitignore` remain in place.
- Local dependencies and build outputs are ignored by Git.

## Tests and checks
- Backend pytest: 5 passed. Covers health response, allowed and disallowed CORS origins, missing routes and generic server errors.
- Frontend TypeScript check and Vite production build passed.
- Live requests to ports 8000 and 5173 returned the same healthy JSON. Frontend HTML and entry module returned HTTP 200. Local CORS preflight returned HTTP 200 with the expected origin.
- Verification used Python 3.13.1 and Node.js 26.15.1 on Windows.
- No commits or pushes were made.

## Known issues
- The installed Starlette test client emits an httpx deprecation warning. Tests pass. Review the test client dependency during a future dependency update.
- The sandbox denied esbuild access during Vite development dependency optimization. The live dev server was verified with approved local execution outside the sandbox. Normal local setup is documented in README.md.
- Browser rendering was not visually inspected during this phase.
- Hosting and multi-user authentication remain outside the local prototype scope. External dataset licensing questions remain as documented in DECISIONS.md.

## Exact next task
After Phase 2 approval, define bill and reminder schemas and SQLite initialization with constraints and migrations. Then implement and test the repository and validated bill endpoints. Do not start Phase 2 before approval.

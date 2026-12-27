# BillWise AI

BillWise AI is a university utility expense management website. Phase 1 provides the React application shell and FastAPI health service. Bill storage, analytics and ML are planned for later phases.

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

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite proxies `/api` to the local backend on port 8000. The shell shows the health status and offers a retry if the service is unavailable. `VITE_API_BASE_URL` can override the default `/api/v1` path. Use only public configuration in `VITE_` variables.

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

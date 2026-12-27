# BillWise AI — project instructions

## Purpose
Build a university fifth-semester Software Engineering website at SSUET for managing electricity, gas, internet and mobile bills. Users should record expenses, view historical comparisons, receive bill forecasts and unusual-increase flags, see explainable recommendations and manage payment reminders. Genuine, evaluated ML is central to the project.

## Stack and architecture
- Frontend: React, TypeScript and Tailwind CSS. Use Recharts for dashboard charts.
- Backend: Python and FastAPI with SQLite persistence. Use NumPy, Pandas and scikit-learn for analysis and ML.
- Visual experience: Three.js through React Three Fiber for a restrained landing-page scene, GSAP and ScrollTrigger for purposeful transitions, Lenis for optional smooth scrolling. Load visual extras on demand and respect reduced motion.
- Keep a modular monolith. The browser calls a versioned REST API. Separate API validation, business services, database access and ML services in the backend. Keep chart and API types explicit in the frontend.
- Start with a local single-user application. Authentication and multi-user isolation require an explicit scope decision before public deployment. Never expose a shared database as a multi-user service.

## Coding standards
- Use SQLAlchemy and Alembic for schema changes. Run automated tests against isolated temporary databases only. Never seed personal development databases with test records.
- Use descriptive names, small modules, typed public interfaces and clear error messages. Validate inputs at API boundaries and enforce database constraints.
- Use integer minor currency units for stored amounts, ISO dates and an explicit currency setting. Do not silently mix currencies. Avoid committing secrets, local databases, generated artifacts or dependencies.
- Test business logic, API contracts, persistence and ML behavior. Keep development commands reproducible and document them when introduced.

## AI/ML requirements
- Train a regression model on historical bills using features available at forecast time. Begin with a simple baseline and a justified regression model. Evaluate chronologically using MAE and RMSE, and report sample counts and limitations.
- Use Isolation Forest or a justified alternative for anomalies. Explain flags in terms of observed amounts and comparable history. Do not label an anomaly as fraud or a proven error.
- Show insufficient-data states when appropriate. Do not fabricate accuracy or claim reliable predictions from small samples. Label synthetic demonstration data clearly.
- Keep historical aggregations and rule-based recommendations explicitly described as such. Recommendations must cite the underlying spending evidence.
- Separate public electricity consumption experiments from personal bill-amount models. Never treat kW or kWh as PKR, or use public consumption as labeled bills. Forecast each utility from eligible user history and disclose data limitations.
- Use only features available at the forecast cutoff. Keep public, synthetic and personal data provenance separate. Follow source licensing and attribution recorded in DECISIONS.md. Weather is optional and must not be required for core forecasts.
- Distinguish electricity consumption forecasts in kWh from actual utility bill forecasts in PKR. Compare Ridge with both last-bill and past-only historical-average baselines on identical chronological splits. Display ML predictions only when evaluation supports them.
- Treat 12 comparable monthly bills as an experimental starting gate, never a guarantee of reliability. Record each dataset's source, authorship, license, attribution and actual download date before use. Public availability alone does not establish redistribution rights.

## Design guidelines
Use midnight backgrounds, electric blue accents and restrained neon lime highlights. Prioritize readable typography, contrast, keyboard access and responsive layouts. Keep dashboard interactions fast and understandable. Provide loading, empty and error states. Decorative motion must be optional and must not block navigation.

## Session handoff
1. Read AGENTS.md, PROJECT_PLAN.md, PROGRESS.md and DECISIONS.md at the start of each session.
2. Inspect existing files and Git status. If Git is unavailable or resolves to an unrelated parent repository, record the limitation and avoid modifying that repository.
3. Identify the exact next unfinished task and check the current approval state. Continue from that point only when authorized.
4. Do not recreate completed features or restart the project without explicit instruction.
5. Update PROGRESS.md after each meaningful milestone with files, tests, issues and the exact next task. Record material decisions in DECISIONS.md and revise the roadmap when scope changes.

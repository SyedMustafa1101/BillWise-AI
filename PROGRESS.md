# BillWise AI — progress

## Current phase
Phase 3 historical analytics and the approved editorial frontend redesign are complete. Phase 4 requires approval.

## Completed
- Phases 0–2 remain complete, including SQLite migrations, bill and reminder CRUD and the ML research strategy.
- Replaced the sidebar and overview with responsive horizontal navigation and an eight-section product landing page.
- Redesigned bill and reminder views while retaining search, filters, sorting, pagination, editing, deletion, status and due dates.
- Added SQL-backed monthly and yearly analytics, category breakdown, payment status totals, electricity kWh, adjacent-period paid spending comparisons, recent bills, CSV export and print summary.
- Added responsive Recharts charts and tabular alternatives. Added a transparent AI Insights roadmap without trained model outputs.
- Added a lazy-loaded Three.js/React Three Fiber scene, static SVG fallback, reduced-motion support and scoped GSAP/ScrollTrigger transitions.
- Updated project instructions, roadmap, decisions and README. Saved browser screenshots in docs/screenshots.

## In progress
No implementation work is in progress.

## Pending
- Obtain approval for Phase 4. Implement chronological evaluation of Ridge against last-bill and historical-average baselines before displaying ML predictions.
- Add justified anomaly detection and evidence-based recommendations, with insufficient-data states.
- Complete remaining accessibility, device performance and deployment testing in Phase 6. Confirm dataset rights and record actual download dates before acquisition.

## Files created or modified
- Backend analytics schemas, routes, SQL aggregation services and tests, plus router registration in app/main.py.
- Frontend navigation, scene and fallback, analytics API and charts, Home, Analytics, Insights and Settings pages. Updated App, bill and reminder views, shared brand mark, styles, API client, HTML and dependency manifests.
- Removed superseded Sidebar, SignalArtwork and Overview components.
- Updated AGENTS.md, PROJECT_PLAN.md, DECISIONS.md, README.md and PROGRESS.md. Added screenshots under docs/screenshots.

## Tests and results
- Backend pytest: 28 passed. One Starlette test-client httpx deprecation warning.
- Frontend TypeScript check and production build passed. Vite reports a large lazy 3D chunk of approximately 943 kB uncompressed, 253 kB gzip.
- Browser verified production desktop and 390-pixel mobile layouts. Tested mobile navigation, bill search, creation and editing, reminder creation and completion, and monthly/yearly analytics. Browser console reported no errors in the final mobile analytics check.
- Browser test used a separate temporary SQLite database with synthetic records. Test servers were stopped. Screenshots contain synthetic data only.
- No commits or pushes were made.

## Known issues
- No authentication or multi-user isolation. Keep the prototype local.
- AI Insights is a roadmap. No forecasting, anomaly model or trained accuracy results exist yet.
- The 3D bundle is substantial and loads only on Home. WebGL and reduced-motion users receive a static illustration. Device performance and full accessibility audits remain pending.
- Comparison uses full adjacent calendar periods. Year-over-year requires all 12 observed months in both years. Missing readings and months are not zero.
- Vite development optimization initially reloaded during analytics navigation. Production preview verification succeeded.

## Exact next task
After Phase 4 approval, define comparable per-utility bill and electricity consumption series, document eligibility and forecast cutoffs, and implement chronological baseline evaluation on isolated fixtures. Keep PKR and kWh targets separate.

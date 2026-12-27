# BillWise AI — development roadmap

## Scope and architecture
Deliver a responsive university web application for recording utility bills and understanding future spending. Start with one local user and PKR as the proposed default currency. Confirm currency and hosting before deployment. React renders the landing page and dashboard, calling FastAPI over JSON. API routes validate requests and invoke services. Services use a SQLite repository for persistence and a separate Python ML module for training and inference. Recharts displays API aggregates and forecasts. The browser never trains models or accesses SQLite directly.

## Phase 0 — planning (current)
- [x] Inspect workspace and write project instructions, roadmap, progress and decisions.
- [ ] Obtain approval for application implementation. No application code before approval.

## Phase 1 — foundation
- [ ] Establish frontend and backend directories, dependency manifests, environment examples, ignore rules and reproducible run commands.
- [ ] Scaffold React with TypeScript and Tailwind, and FastAPI with a health endpoint. Configure development API proxy or explicit CORS origins.
- [ ] Add typed API client, routing, shared layout and error handling. Verify a browser-to-API health request.
- [ ] Establish tests and basic formatting checks. Document setup and supported runtime versions after verifying them.

## Phase 2 — data and bill management
- [ ] Define bill fields: ID, category, provider, billing month, amount in minor units, due date, payment status and timestamps. Define reminder records and relationships.
- [ ] Create SQLite schema initialization and a repeatable schema migration approach. Use parameterized queries, transactions and foreign keys.
- [ ] Implement validated create, list, filter, update and delete endpoints. Define duplicate handling for a provider and billing period.
- [ ] Build accessible bill forms and a searchable, paginated bill list with confirmation for deletion. Add loading, empty and error states.
- [ ] Add reminder scheduling and due/overdue views. Start with in-app reminders; external notifications require a separate delivery design.
- [ ] Test validation, persistence across restarts, duplicate handling and payment status transitions.

## Phase 3 — historical analysis and dashboard
- [ ] Compute monthly and yearly totals, category breakdowns and period comparisons from stored bills. Distinguish missing months from zero spending.
- [ ] Expose date-filtered aggregation endpoints with consistent currency and period boundaries.
- [ ] Build summary cards, time-series and category charts, and a comparison table with accessible text equivalents.
- [ ] Add a report view with selected date range and printable summary. Verify totals against known fixtures.

## Phase 4 — genuine ML and recommendations
- [ ] Define per-category or provider series and minimum-history checks. Build lagged features using only information available at prediction time; handle missing months explicitly.
- [ ] Compare a last-observed or seasonal baseline with a simple regression model such as Ridge. Use chronological holdout or rolling validation and report MAE, RMSE, sample counts and baseline results.
- [ ] Fit on eligible training data only. Return forecast provenance and an insufficient-data state when history is inadequate. Document how models are retrained and versioned.
- [ ] Implement Isolation Forest on comparable historical observations where sufficient data exists. Assess flags on controlled examples and explain differences from recent typical bills. Use a transparent descriptive fallback for short histories.
- [ ] Generate clearly labeled rule-based recommendations from measured category changes, recurring costs and due dates. Include the supporting figures and avoid unsupported financial claims.
- [ ] Add endpoints and dashboard panels for forecasts, evaluation, flags and explanations. Test leakage prevention, sparse data, outliers and deterministic behavior.
- [ ] Provide optional, clearly labeled synthetic demo data with a reproducible generator. Keep demo evaluation separate from real user data.

## Phase 5 — visual experience
- [ ] Design a responsive fintech-inspired landing page and dashboard using shared color, type and spacing tokens.
- [ ] Add a lightweight React Three Fiber scene using Three.js for the landing page, with static fallback and lazy loading.
- [ ] Add restrained GSAP and ScrollTrigger transitions. Evaluate Lenis on the landing page only; preserve native scrolling when reduced motion is enabled.
- [ ] Verify keyboard navigation, contrast, touch behavior and mobile performance. Keep dashboard interactions independent of animation.

## Phase 6 — testing and delivery
- [ ] Run backend unit and API integration tests against temporary SQLite databases, frontend component tests and an end-to-end user flow.
- [ ] Test data isolation assumptions, invalid inputs, date boundaries, missing data and model reproducibility. Review dependency and security risks.
- [ ] Measure page load and animation performance on a modest device. Fix major accessibility and usability issues.
- [ ] Prepare deployment instructions, environment configuration, database backup and restore guidance. Decide hosting and authentication before any public deployment.
- [ ] Prepare academic demonstration and report with methodology, baseline comparisons, limitations and screenshots. Record final test results and handoff.

## Acceptance and risks
Each phase ends with tests and a PROGRESS.md update. Forecast usefulness depends on sufficient comparable history; a semester demo may need labeled synthetic data. Monthly observations are sparse and model estimates may be unstable. Isolation Forest flags are sensitive to sample size and settings. SQLite is suitable for a local demo, with limitations for concurrent writes and multi-user hosting. 3D and animation can impair performance or accessibility, so use fallbacks and measure the result. Scope authentication, external reminders and production hosting separately.

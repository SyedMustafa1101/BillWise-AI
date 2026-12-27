# BillWise AI — decisions

## 001 — Modular monolith
Use React in the browser and FastAPI as a single Python service. Separate routes, validation, services, persistence and ML within the backend. This keeps deployment and teaching demonstrations manageable while maintaining clear boundaries.

## 002 — Local-first persistence
Use SQLite for a local single-user prototype. Store monetary values as integer minor units, with an explicit currency and ISO dates. Propose PKR as the initial default for the SSUET context, subject to review. Do not support multiple currencies in aggregated totals without conversion. Public multi-user hosting needs authentication, authorization and a database concurrency review.

## 003 — Forecasting and evaluation
Start with a last-observed baseline and evaluate Ridge regression on lagged bill features. Use chronological validation to avoid future information leaking into training. Report MAE and RMSE alongside baseline performance, sample counts and evaluation dates. Select minimum-history thresholds after inspecting available data and validation feasibility. Withhold forecasts or label them experimental when evidence is insufficient.

## 004 — Anomaly detection and recommendations
Use scikit-learn Isolation Forest where comparable history is sufficient. Fix the random seed for reproducibility and expose the observed amount and comparison context. For sparse histories, use clearly identified descriptive comparisons or show no flag. Recommendations use transparent rules over actual aggregates and are not presented as trained models.

## 005 — Interface and motion
Use Recharts for responsive charts and Tailwind for shared styling. Reserve React Three Fiber and Three.js for a lazy-loaded landing scene. Use GSAP and ScrollTrigger for limited transitions, with Lenis considered for landing-page scrolling. Respect reduced-motion settings and provide a static fallback. Dashboard usability takes priority over visual effects.

## 006 — Reminder scope
Begin with stored reminders and in-app due-date indicators. Email, SMS and background delivery introduce scheduling, credentials and delivery reliability concerns and remain outside the initial scope.

## 007 — Demonstration data
Allow an opt-in reproducible synthetic dataset for demonstrating the pipeline. Mark it clearly and keep its metrics separate from results on real bills. Synthetic results do not establish real-world accuracy.

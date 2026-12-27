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

## 008 — Separate consumption and billing targets
Use PRECON for Pakistan-focused electricity consumption experiments and UCI as a separate time-series benchmark. Their power and energy readings cannot supply PKR bill labels. Actual bills depend on billing periods, tariffs, slabs, taxes and adjustments. Do not infer amounts without verified inputs. Personal bill models train on the user's comparable bill history, including non-electric utilities. Do not transfer public consumption metrics to bill predictions.

## 009 — Source rights and attribution
- [LUMS Energy Informatics Group](https://lei.lums.edu.pk/publications_datasets.html) describes PRECON and provides access to the files. [Open Data Pakistan](https://www.opendata.com.pk/dataset/precon-pakistan-residential-electricity-consumption-dataset) lists CCZero. The LUMS dataset listing does not clearly state a license, so verify the specific file terms with LUMS before redistribution. Credit the group and cite Nadeem and Arshad, 2019, [PRECON: Pakistan Residential Electricity Consumption Dataset](https://doi.org/10.1145/3307772.3328317). Do not assume the paper's publication terms license the data.
- [UCI](https://doi.org/10.24432/C58K54) lists CC BY 4.0 for Individual Household Electric Power Consumption. Credit Georges Hebrail and Alice Berard, link the DOI and [license](https://creativecommons.org/licenses/by/4.0/), and identify changes.
- [Open-Meteo](https://open-meteo.com/en/license) offers API data under CC BY 4.0. Credit [Open-Meteo](https://open-meteo.com/) near displayed weather data, link the license and disclose transformations. Review relevant upstream attribution notices. [Free API terms](https://open-meteo.com/en/terms) cover non-commercial educational use subject to rate limits. Commercial access and higher volume require reviewing paid plans. The API server's code license is separate from the data license.
- Record retrieval date, source, version or query, units and transformations for each experiment. Keep raw data out of Git and review redistribution rights before publishing samples.

## 010 — Evaluation and weather boundaries
Use chronological validation and a last-observed baseline for personal bills and consumption experiments. Evaluate held-out households separately when testing generalization. Ridge is a simple candidate for small tabular series, subject to adequate history. Report MAE and RMSE in the target's units with sample counts. Proposed history gates are provisional and do not guarantee reliability.

Open-Meteo weather is optional. Historical reanalysis describes past conditions and cannot serve as known future weather. Operational experiments require as-issued forecasts or past-only climatology. Compare against a no-weather model on the same dates. Avoid paid services and keep the core workflow functional without network access.

## 011 — Model selection and experimental gates
Compare Ridge with last-bill and historical-average baselines on the same chronological forecasts. Each baseline uses only observations before the cutoff. Select Ridge for display only when it improves both MAE and RMSE over both baselines and the evidence is adequate. Otherwise label the supported baseline or withhold a forecast. Report sample counts and evaluation dates. The initial gates of 12 comparable monthly bills and three evaluable forecasts are experimental feasibility checks, with no guarantee of reliability. Reassess stability as data grows. Keep tuning inside training folds and use a separate evaluation period where feasible.

## 012 — Source register
Research reviewed 2026-12-27. No datasets have been downloaded. Record the actual download date, version or query, checksum where available, units and transformations in the experiment record when data is acquired. Preserve attribution with derived reports.

| Source and authorship | License evidence | Attribution and download date |
| --- | --- | --- |
| [PRECON](https://web.lums.edu.pk/~eig/precon.html), LUMS Energy Informatics Group, Ahmad Nadeem and Naveed Arshad (2019 paper) | [Open Data Pakistan](https://www.opendata.com.pk/dataset/precon-pakistan-residential-electricity-consumption-dataset) lists CC0. Confirm LUMS file terms before redistribution. | Credit LUMS and cite [Nadeem and Arshad](https://doi.org/10.1145/3307772.3328317). Not downloaded. |
| [REWD-P](https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html), LUMS Energy Institute. [Project listing](https://fair-forward.github.io/datasets/projects/ui_54-promoting_energy_conservation_and_market_analysis/) identifies LUMS and a contact, Naveed Arshad. | No explicit license found on the publisher page. FAIR Forward lists none. Confirm reuse and redistribution rights with LUMS before ingestion. | Credit LUMS Energy Institute and record any author or citation notice supplied with files. Not downloaded. |
| [UCI household power](https://doi.org/10.24432/C58K54), Georges Hebrail and Alice Berard | UCI lists [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). | Cite authors, dataset DOI and license, and disclose transformations. Not downloaded. |
| [Open-Meteo historical weather](https://open-meteo.com/en/docs/historical-weather-api), Open-Meteo and relevant upstream weather providers | [CC BY 4.0](https://open-meteo.com/en/license) data. [Free API terms](https://open-meteo.com/en/terms) limit access to non-commercial use and rate limits. | Link Open-Meteo beside displayed data, credit relevant upstream sources, link license and disclose changes. No API data downloaded. |

REWD-P includes weather and may reduce the need for Open-Meteo in research. Check time and location coverage first. Both remain optional. Electricity consumption targets are kWh. Actual utility bill targets are PKR and require personal bill labels. Neither public electricity datasets nor weather can supply bill labels.

## 013 — Phase 1 foundation
Use Vite with its React and Tailwind plugins for the frontend. Use Vite's config runner to load the TypeScript configuration without bundling it. The development proxy forwards `/api` to FastAPI on loopback port 8000. Configure explicit local CORS origins for direct requests. Keep the initial shell as a single view with anchor navigation until additional pages exist.

Use FastAPI, Uvicorn and pydantic-settings for the backend. Settings read `BILLWISE_` environment variables and an optional local `.env` from the backend working directory. Keep health routes separate from app initialization and return a generic response for unexpected errors. Pin Python direct dependencies and retain the npm lockfile. Database and ML dependencies remain deferred to their planned phases.

The sandbox denied esbuild access during Vite dependency optimization. The live development server was verified outside the sandbox. This is an environment restriction encountered during verification. The build and type check also passed in the sandbox.


## 014 — Bill persistence and lifecycle
Use SQLAlchemy sessions with SQLite foreign keys enabled and Alembic migrations at startup. Keep nullable user IDs for future authentication. This local prototype has no authentication or user isolation and must not be exposed publicly.

Store PKR in integer paisa. Return decimal strings in the API. Store paid or unpaid state and derive overdue from the server's local date. Summary buckets are mutually exclusive. Preserve optional readings as null when missing. Allow multiple bills in the same month for distinct records.

Reminder foreign keys use ON DELETE SET NULL so deleting a bill preserves reminders. Tests use temporary databases. The API uses the requested /api/bills and /api/reminders paths while retaining the Phase 1 health path.


## 015 — Editorial product identity

Replace the earlier sidebar and blue/lime workspace direction with responsive horizontal navigation and an editorial landing page. Use the approved space, violet, cyan, coral, lime and cloud palette. Manrope supplies interface typography and Instrument Serif italic supplies display emphasis. Keep functional workspaces light and use dark sections for product storytelling.

## 016 — Motion and rendering

Load the Three.js/React Three Fiber scene separately from the main interface. Cap pixel density, pause rendering offscreen and use a static SVG when WebGL is unavailable or reduced motion is requested. Scope GSAP and ScrollTrigger to the landing page and clean up their effects on navigation. Native scrolling avoids a second scrolling layer. Lenis remains optional.

## 017 — Historical analytics

Aggregate stored records by billing month and category in SQL. Amounts remain integer paisa in storage and decimal strings in responses. Paid, unpaid and overdue buckets are disjoint and reflect current status on the server date. Electricity consumption includes only electricity records with a recorded units value, interpreted as kWh. Missing readings and months are not zero.

Compare paid spending with the preceding calendar month or year. A year comparison requires all twelve observed months in both years. A zero prior amount has no percentage change. Comparison uses the full adjacent periods even when a display range is selected. Export only monthly aggregates, excluding provider and consumer identifiers.

Use Recharts for responsive charts and provide tabular alternatives. Reports are local, single-user views. No model is trained or served in this phase.

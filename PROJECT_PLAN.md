# BillWise AI — development roadmap

## Scope and architecture
Deliver a responsive university web application for recording utility bills and understanding future spending. Start with one local user and PKR as the proposed default currency. Confirm currency and hosting before deployment. React renders the landing page and dashboard, calling FastAPI over JSON. API routes validate requests and invoke services. Services use a SQLite repository for persistence and a separate Python ML module for training and inference. Recharts displays API aggregates and forecasts. The browser never trains models or accesses SQLite directly.

## Phase 0 — planning (complete)
- [x] Inspect workspace and write project instructions, roadmap, progress and decisions.
- [x] Review the ML strategy and incorporate requested improvements.
- [x] Obtain explicit approval to start Phase 1.

## Data strategy and source review

Public data supports electricity consumption experiments and pipeline validation. Personal bill records support currency forecasts for electricity, gas, internet and mobile. Maintain separate datasets, targets, model artifacts and evaluation reports. Public meter readings contain no Pakistani billing amounts and cannot establish bill forecast accuracy. No public dataset is required to run the personal bill workflow.

| Source | Data and proposed use | Limits and rights |
| --- | --- | --- |
| [PRECON, LUMS](https://lei.lums.edu.pk/publications_datasets.html) and [dataset files](https://web.lums.edu.pk/~eig/precon.html) | Minute-level household load in kW, selected appliance loads and household metadata for 42 Pakistani homes over roughly a year. Prefer for local consumption experiments, daily/monthly energy aggregation and household comparisons. | Small, Lahore-focused sample, uneven appliance coverage and possible gaps. No tariffs or bills. The [Open Data Pakistan catalogue](https://www.opendata.com.pk/dataset/precon-pakistan-residential-electricity-consumption-dataset) lists CC0; confirm terms with LUMS for the specific files before redistribution. Credit LUMS Energy Informatics Group and cite the [PRECON paper](https://doi.org/10.1145/3307772.3328317). |
| [UCI Individual Household Electric Power Consumption](https://doi.org/10.24432/C58K54) | Minute-level active/reactive power, voltage, current and three sub-meter readings for one household in Sceaux, France, 2006–2010. Useful for time-series preprocessing and a separate long-history benchmark. | One French household, older conditions and missing readings limit transfer to Pakistan. UCI lists CC BY 4.0. Credit Hebrail and Berard, link the DOI and license, and describe transformations. |
| [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api) | Gridded historical reanalysis for coordinates, including temperature, humidity and precipitation. Optionally join daily weather to dated electricity consumption for exploratory features. | Reanalysis estimates differ from local meter observations and are not future forecasts. Data is CC BY 4.0, with [attribution](https://open-meteo.com/en/license) and change disclosure. [Free API terms](https://open-meteo.com/en/terms) allow non-commercial educational use within limits. Commercial use or higher volume requires reviewing paid terms. No paid API is needed for the project. |

### Additional Pakistan source — REWD-P
The [LUMS Energy Institute REWD-P page](https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html) describes 60 homes across Lahore, Multan, Peshawar, Karachi, Islamabad and Skardu. It offers household and appliance electricity CSVs, city weather CSVs, energy and weather ZIPs and metadata XLSX. The publisher reports about one year of minute-level energy readings and 18 months of weather with up to ten variables. The page lists House1–House59 despite describing 60 homes. Verify actual files, units, timestamps, coverage and city joins before use.

REWD-P is a candidate for weather and consumption experiments alongside PRECON. Its public download page does not specify a license, and [FAIR Forward](https://fair-forward.github.io/datasets/projects/ui_54-promoting_energy_conservation_and_market_analysis/) lists none. Confirm reuse and redistribution terms with LUMS before ingestion. Credit LUMS Energy Institute and the project team. No bill amounts are supplied.

### Public consumption experiments
- Obtain data from official sources when approved for implementation. Record source, version, license, retrieval date, units and transformations. Keep raw files outside Git and do not publish household metadata. Validate timestamps, cadence and missing intervals.
- Record publisher, authors, source URL, license evidence, attribution, actual download date, version or query, checksum where available and transformations for each source. Mark dates as not downloaded until retrieval. Check overlap before combining LUMS datasets.
- Integrate power in kW over observed intervals in hours to estimate kWh. For regular one-minute averages, sum kW / 60. Track coverage and reject or flag incomplete periods instead of filling long gaps with zeros. UCI sub-meter values are Wh per minute and require separate conversion.
- Build daily or monthly series per household. Compare last-observed and past-only historical-average baselines with Ridge regression using lagged consumption and calendar features. Consider seasonal baselines with enough seasons. Evaluate future periods and, separately, held-out households. Keep target periods separated in temporal tests.
- Report MAE and RMSE in kWh at the chosen horizon, counts, coverage and baseline results. PRECON has limited monthly history per home. Prefer daily experiments if monthly validation is too small. UCI is a separate benchmark and cannot validate Pakistani bills.

### Personalized bill forecasts
- Target the next billed amount in PKR for each user, utility and provider series. Use billing period and past amounts, with optional usage and tariff inputs only if actually recorded and available at the cutoff. Do not pool unrelated utilities or silently convert consumption into money.
- Compare Ridge on lagged amounts and calendar features with two baselines. Last-bill uses the most recent comparable bill. Historical-average uses the mean of comparable bills available before each cutoff. Use rolling-origin evaluation or a final chronological holdout with identical forecast dates and horizons. Tune only within training folds.
- Report MAE and RMSE in PKR, sample counts, evaluation window and baseline comparison. MAE is average absolute error and RMSE gives more weight to large errors. Show Ridge as the selected ML forecast only when it improves both metrics over both baselines on comparable out-of-sample forecasts and evidence is adequate. Otherwise show the better supported baseline or an insufficient-data state. Disclose small samples and the selection process.
- Start experiments at 12 comparable monthly bills and at least 3 evaluable chronological forecasts after lag construction. These are provisional feasibility gates, never scientifically guaranteed minimums for reliability. Check fold sizes and stability and revise with evidence. With less data show history and an explicitly labeled baseline estimate if available, or an insufficient-data state. Three test forecasts alone cannot establish reliability.

### Anomalies and optional weather
- Train Isolation Forest on comparable past bill amounts and, where sufficient, changes from a past-only rolling reference. Score a new bill against prior history. Fix the seed, record settings and explain flags with the amount and reference values. Small monthly histories may be too sparse for useful training. Use a clearly labeled descriptive increase check or suppress flags then.
- Test on chronological examples and controlled injected increases, reporting false alarms and detection rates only where labels are known. Do not equate flags with fraud or confirmed errors.
- Weather is an optional electricity consumption experiment. Cache bounded requests by coarse location and date, record model and units, and attribute Open-Meteo. Avoid transmitting addresses or bill records. For future forecasts use only weather forecasts available at issuance or past-only climatology. Never use realized future archive weather as if it were known. If historical forecast snapshots are unavailable, label any observed-weather experiment retrospective and exclude it from operational forecast claims.
- Compare weather and no-weather models on identical time splits. Skip weather when coverage, API access or forecast availability is inadequate. Core bill forecasting must work offline.

## Phase 1 — foundation (complete)
- [x] Establish frontend and backend directories, dependency manifests, environment examples, ignore rules and reproducible run commands.
- [x] Scaffold React with TypeScript and Tailwind, and FastAPI with a health endpoint. Configure development API proxy and explicit CORS origins.
- [x] Add typed API client, shared layout and error handling. Verify live frontend-proxy-to-API health requests.
- [x] Establish backend tests, frontend type checking and production build checks. Document setup and verified runtime versions. Add route navigation when multiple views are introduced.

## Phase 2 — data and bill management (complete)
- [x] Define bill and reminder schemas with nullable future user IDs, integer minor units and optional meter readings. Include water among supported categories.
- [x] Create SQLite initialization and Alembic migrations with foreign keys enabled.
- [x] Implement validated CRUD, filtering, sorting, pagination and summary endpoints. Allow multiple records per provider and month for distinct bills.
- [x] Build accessible bill forms, search, filters, detail views and deletion confirmation. Add loading, empty and error states.
- [x] Add in-app reminder creation, editing, completion and deletion. Keep reminders when a linked bill is deleted.
- [x] Test validation, persistence, relationships, summaries and derived overdue status using isolated databases. Connect overview to real records.

## Phase 3 — historical analytics and editorial redesign (complete)
- [x] Aggregate monthly and yearly billed amounts, current payment status, categories and electricity consumption from stored bills.
- [x] Add validated month ranges and comparable period reports. Preserve missing months and disjoint payment buckets.
- [x] Build responsive Recharts visualizations, accessible data tables, recent activity, CSV export and printable summaries.
- [x] Replace sidebar with responsive horizontal navigation and an eight-section editorial landing page. Redesign bill and reminder workflows and add the AI Insights foundation.
- [x] Add a lazy 3D landing scene, static fallback and reduced-motion-aware GSAP transitions. Verify desktop and mobile workflows using isolated synthetic data.
- [x] Run backend tests and frontend production build. Record screenshots and update documentation.

## Phase 4 — genuine ML and recommendations
- [ ] Define per-category or provider series and minimum-history checks. Build lagged features using only information available at prediction time; handle missing months explicitly.
- [ ] Compare Ridge with last-bill and past-only historical-average baselines. Use chronological holdout or rolling validation and report MAE, RMSE, sample counts and baseline results. Select ML only when both metrics improve over both baselines and evidence is adequate.
- [ ] Fit on eligible training data only. Return forecast provenance and an insufficient-data state when history is inadequate. Document how models are retrained and versioned.
- [ ] Implement Isolation Forest on comparable historical observations where sufficient data exists. Assess flags on controlled examples and explain differences from recent typical bills. Use a transparent descriptive fallback for short histories.
- [ ] Generate clearly labeled rule-based recommendations from measured category changes, recurring costs and due dates. Include the supporting figures and avoid unsupported financial claims.
- [ ] Add endpoints and dashboard panels for forecasts, evaluation, flags and explanations. Test leakage prevention, sparse data, outliers and deterministic behavior.
- [ ] Provide optional, clearly labeled synthetic demo data with a reproducible generator. Keep demo evaluation separate from real user data.

## Phase 5 — visual experience (landing foundation delivered in Phase 3)
- [x] Design a responsive fintech-inspired landing page and workspace using shared color, type and spacing tokens.
- [x] Add a React Three Fiber scene using Three.js for the landing page, with static fallback and lazy loading.
- [x] Add restrained GSAP and ScrollTrigger transitions. Retain native scrolling and defer Lenis unless a measured need arises.
- [ ] Verify keyboard navigation, contrast, touch behavior and mobile performance. Keep dashboard interactions independent of animation.

## Phase 6 — testing and delivery
- [ ] Run backend unit and API integration tests against temporary SQLite databases, frontend component tests and an end-to-end user flow.
- [ ] Test data isolation assumptions, invalid inputs, date boundaries, missing data and model reproducibility. Review dependency and security risks.
- [ ] Measure page load and animation performance on a modest device. Fix major accessibility and usability issues.
- [ ] Prepare deployment instructions, environment configuration, database backup and restore guidance. Decide hosting and authentication before any public deployment.
- [ ] Prepare academic demonstration and report with methodology, baseline comparisons, limitations and screenshots. Record final test results and handoff.

## Acceptance and risks
Each phase ends with tests and a PROGRESS.md update. Forecast usefulness depends on sufficient comparable history; a semester demo may need labeled synthetic data. Monthly observations are sparse and model estimates may be unstable. Isolation Forest flags are sensitive to sample size and settings. SQLite is suitable for a local demo, with limitations for concurrent writes and multi-user hosting. 3D and animation can impair performance or accessibility, so use fallbacks and measure the result. Scope authentication, external reminders and production hosting separately.

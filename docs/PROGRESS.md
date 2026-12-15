# OrthoOS — Project Progress & Approval Gate (`PROGRESS.md`)

> **Governance Rule:** Agents must check this file before any work and must **STOP** at phase gates. Only the product owner may authorize transitions, Git checkpoints, cloud spending, or `ORTHO-P1.2.4+` execution.

---

## Current Phase Status

| Field | Value |
| :--- | :--- |
| **Current Day** | **Day 1: `COMPLETE`** \| **Day 2: `IN_PROGRESS`** (Project Sprint: December 2–31, 2026; Date: 2026-12-16; Day 2 **not complete**; **Day 3: `LOCKED`**) |
| **Phase ID** | `ORTHO-P1.2.8B` — Final Day 2 Documentation & PR Preparation (`ORTHO-P1.2.7`: **`COMPLETE`** at `66bdb26` \| `ORTHO-P1.2.8A`: **`ACCEPTED`** \| `ORTHO-P1.2.8B`: **`PENDING_FINAL_REVIEW`**) |
| **Next Phase** | **`Documentation checkpoint`: `PENDING_MANUAL_COMMIT_AND_PUSH`** \| **`ORTHO-P1.2.8C`: `LOCKED_PENDING_CHECKPOINT`** \| **`ORTHO-P1.2.8D`: `LOCKED`** |
| **Implementation Status** | Reconciled `ORTHO-P1.2.7` security hardening & verification checkpoint as **`COMPLETE`** and pushed at `66bdb26f9f960d8af6ac264aea819e6a31e54738` (`7` modified paths; local & remote `origin/feature/1.2-application-foundation` synchronized; clean working tree at checkpoint; `develop` `0eb5409e4d24118340001fe22ce61e9528a180b8` & `main` `83935557234693d626356acd46cb1d955357cce4` unchanged). Completed read-only cumulative branch & PR readiness review (`ORTHO-P1.2.8A = ACCEPTED`) and prepared `ORTHO-P1.2.8B` documentation reconciliation + `feature/1.2-application-foundation` -> `develop` PR draft (`README.md` & `docs/PROGRESS.md` only; `0` new files/code/deps). Pre-documentation baseline (`66bdb26` vs `develop` `0eb5409`): `7` engineering commits, `65` unique changed files (`61` added, `4` modified, `0` deleted; root/Python tooling `4` files, frontend config/assets `17` files), `10,529` insertions, `23` deletions, `92` tracked files, `0` commits behind `develop`. Upcoming doc commit brings expected feature-branch commit count to `8` while keeping `65` unique changed paths, subject to verification. **PR not yet created, merge not yet performed, Day 2 remains `IN_PROGRESS`, zero cloud expenditure, and cloud-only AI policy unchanged.** |
| **Verification Status** | Preserved accepted `1.2.7B-R2` + `1.2.7C-R1` evidence (not re-run for doc edits): **`165` combined passing tests** (`82` backend `pytest` + `83` frontend `vitest` [`59` API + `12` hook + `12` App], `exit 0`) \| `4/4` ambient-env child-process runs (`82/82` passed) \| `ruff format`/`ruff check`/`mypy` (`14` files)/`tsc`/`eslint`/`prettier`/Vite build (`32` modules: HTML `0.49 kB`, CSS `25.03 kB`, JS `258.07 kB`, gzip JS `78.44 kB`) `exit 0` \| `bandit -r backend` `exit 0` (`0` findings); `bandit -r backend tests` `exit 1` (`129` reviewed test-only `B101`) \| All `6` dependency audits (December 15, 2026, `18:39:08 IST`) `exit 0` with zero known vulns in audited scopes \| Live loopback HTTP/CORS, browser CORS allowed/denied (`MissingAllowOriginHeader` / `Unavailable`)/restored (`Retry`), Swagger `/docs` rendering (`MAINT-009`), dark-mode contrast fix, and workspace Python/Git secret scan (`92` considered, `89` scanned: `0` high-entropy, `4` benign synthetic test fixtures, `0` confirmed secrets) \| Cumulative pre-doc `git diff --check origin/develop..HEAD -- . ':!frontend/public/fonts/IBM-Plex-LICENSE.txt'` `exit 0`; `gh` readiness verified (`ynavyadevi-ops/OrthoOS`, `develop` branch protection API HTTP `403`, CI `.gitkeep` not yet implemented, merge commit allowed) |
| **Verified Git Baseline** | Branch `feature/1.2-application-foundation` at starting `HEAD` `66bdb26f9f960d8af6ac264aea819e6a31e54738` (`origin/feature/1.2-application-foundation` synchronized) \| `8393555` (`main`) -> `0eb5409` (`develop`, PR `#2`) -> `81cc0ec` (`1.2.1`) -> `77ca69e` (`1.2.2`) -> `8014eea` (`1.2.3`) -> `7120579` (`1.2.4`) -> `4466bad` (`1.2.5`) -> `eadecee` (`1.2.6`) -> `66bdb26` (`1.2.7`: `COMPLETE`, `7` paths) \| `ORTHO-P1.2.8B`: `2` modified tracked docs (`README.md`, `docs/PROGRESS.md`; `0` untracked, `0` staged) \| `Documentation checkpoint`: `PENDING_MANUAL_COMMIT_AND_PUSH` |
| **Baseline Preservation** | All `9` ADRs (`ADR-001`–`ADR-009`) remain unchanged and `APPROVED`; all `38` requirements (`29` FR + `9` NFR) remain unchanged and `PLANNED`; all `17` `.gitkeep` placeholders preserved; `package.json`, `package-lock.json` (`D7E77C956EEB331E0F0D9F664646064F8D2187AD0360879AD5ACCF208581AC75`), tooling configs, logo path geometry & [orthoos.svg](file:///C:/Projects/OrthoOS/frontend/public/orthoos.svg) (`99C7D43B91686C4BDF2CFC17D86F7BDC7FBB9946F6564F3E48598BE49CE1A260`), local font WOFF2s & original licenses (preserving upstream trailing space on line `21` of `IBM-Plex-LICENSE.txt` as a narrow license-preservation exception), `pyproject.toml`, `uv.lock` (`9390807A9DD4D3EB6E9F4E060811A684DC750AD3D74D6170EBAA0CD497E91E06`), `.env.example`, `.venv`, and `.tools/uv-venv` preserved unchanged. |
| **Approval Status** | `ORTHO-P1.1.1`–`ORTHO-P1.2.7D`: `COMPLETE` (`66bdb26`, `7` paths) \| `ORTHO-P1.2.8A`: **`ACCEPTED`** \| `ORTHO-P1.2.8B`: **`PENDING_FINAL_REVIEW`** \| `Documentation checkpoint`: **`PENDING_MANUAL_COMMIT_AND_PUSH`** \| `ORTHO-P1.2.8C`: **`LOCKED_PENDING_CHECKPOINT`** \| `ORTHO-P1.2.8D`: **`LOCKED`** |
| **Orchestration Review Decisions** | *Preserved Backend, Packaging & Bandit Exceptions (`1.2.3`–`1.2.7C`):*<br>1. **Bandit (`B101` Test-Only Exception):** Accepted **`129` Low-severity (`High` confidence) `B101:assert_used` findings** exclusively from reviewed `pytest` assertions (`tests/integration/test_health.py`: `81`, `tests/unit/test_config.py`: `37`, `tests/unit/test_python_foundation.py`: `11`), unfiltered exit `1` (`0` Medium/High/other) and `bandit -r backend` exit `0` (`0` findings). Not globally suppressed and not extended to production code.<br>2. **Closed Deferred Items (`1.2.7C`):** Previously deferred **browser CORS-denial enforcement** (`net::ERR_FAILED` / `Unavailable` / `Retry`), **explicit request-owned timer & abort-listener cleanup assertions** (`client.test.ts`), and **Swagger UI `/docs` visual rendering** (`MAINT-009`) are **`VERIFIED`**.<br>3. **Process Teardown & Vite Lock Disposition:** Preserved `1.2.3` Uvicorn `CTRL_BREAK_EVENT` (`3`) and `1.2.4`/`1.2.6C` Vite wrapper (`255`); `1.2.7C` background tasks were stopped forcefully (`manage_task kill`) with `0` remaining listeners and `5` transient `TimeWait` sockets after cleanup. Vite `preview --bypass-lock` was used solely for an orphaned lock (`PID 2476`) after verifying `0` live process/socket (not default startup procedure).<br>4. **Preserved UI/Test Exceptions:** Existing `jsdom` `Ctrl+click` navigation stderr notice; runtime `getComputedStyle` & screen-reader speech checks not performed; live `http`/invalid-response UI states covered via automated integration tests without artificial runtime endpoints; no comprehensive external-traffic capture or complete secret/provenance/zero-risk claim; and `IBM-Plex-LICENSE.txt` `.gitattributes` CRLF/line-`21` exception. |
| **Remaining Security & Platform Limitations** | 1. **Interpreter & Host `pip` Maintenance (`MAINT-006`):** Host base Python `3.12.10` carries `pip 25.0.1` (`OPEN / DEFER_WITH_REASON`; project `.venv` and `.tools/uv-venv` are isolated at `pip 26.3`); host upgrades required before public exposure or untrusted external inputs.<br>2. **Linux x86_64 Runtime (`MAINT-007`):** Verified on Windows x64 only (`OPEN / DEFER_WITH_REASON`); Linux x86_64 execution deferred to Docker/CI phases (`wsl.exe` sandbox access denied and Docker Engine pipe stopped).<br>3. **Secret Scanning & Supply-Chain Provenance (`MAINT-008`):** Workspace Python/Git scan (`92` files considered, `89` scanned, `0` high-entropy, `4` benign synthetic test `CREDENTIAL_URL` hits) strengthens workspace checks (`OPEN / PARTIALLY_STRENGTHENED`), while dedicated scanners (`gitleaks`), Git-history scanning, PEP 740 attestations (`fastapi`, `uv`, `ruff`, `mypy`), `132/242` npm provenance gaps, and missing `Inter-4.1.zip` upstream digest remain unresolved.<br>4. **Swagger External CDN Deployment Consideration (`MAINT-009` Resolved for Rendering):** Interactive `/docs` visual rendering is verified, while reliance on external `cdn.jsdelivr.net` / `fastapi.tiangolo.com` assets without SRI (`integrity=`) and offline unavailability remain deployment considerations rather than resolved security controls.<br>5. **Sandbox & Loopback Scope:** Audits (`pip-audit`/`npm audit`), loopback servers, browser subagent checks, and `Get-NetTCPConnection` required scoped host permission; initial sandbox audit DNS failure resolved outside sandbox; dev/preview remain bound strictly to `127.0.0.1`. |
| **Next Permitted Action** | Product owner completes the manual documentation Git commit & push (`README.md`, `docs/PROGRESS.md` on `feature/1.2-application-foundation` from `HEAD 66bdb26`) prior to unlocking **`ORTHO-P1.2.8C`** PR creation/merge. |

---

## Day 2 Pre-Merge Readiness & Documentation Reconciliation (`ORTHO-P1.2.8A`–`B`)

- **Reconciled Security Checkpoint (`ORTHO-P1.2.7`):** Committed and pushed as **`66bdb26f9f960d8af6ac264aea819e6a31e54738`** (`7` modified tracked paths; local & `origin/feature/1.2-application-foundation` synchronized).
- **Pre-Documentation Cumulative Baseline (`66bdb26` vs `develop` `0eb5409`):** `7` engineering commits (`81cc0ec`, `77ca69e`, `8014eea`, `7120579`, `4466bad`, `eadecee`, `66bdb26`), **`65` unique changed files** (`61` added, `4` modified, `0` deleted), **`10,529` insertions**, **`23` deletions**, **`92` tracked files**, and **`0` commits behind `develop`** (corrected category totals: root/Python tooling `4` files; frontend config/assets `17` files).
- **Upcoming Documentation Checkpoint:** Committing `README.md` and `docs/PROGRESS.md` for `ORTHO-P1.2.8B` brings the expected Day 2 feature-branch commit count to **`8`** while preserving **`65` unique changed paths**, subject to verification.
- **GitHub Readiness (`ynavyadevi-ops/OrthoOS`):** Base `develop` (`0eb5409`) <- Head `feature/1.2-application-foundation` (descendant of `develop`), merge commits allowed (`mergeCommitAllowed: true`), branch protection inspection returned HTTP `403` (unavailable on private free plan; do not treat as confirmed absent), GitHub Actions CI not yet implemented (`.github/workflows/.gitkeep`), `git merge-tree --write-tree` unavailable due to read-only `.git/objects` (conflict-free integration expected from verified descendant ancestry; actual GitHub mergeability & checks to be verified after PR creation).

---

## Security Readiness, Hardening & Consolidated Verification (`ORTHO-P1.2.7A`–`D` — `COMPLETE` at `66bdb26`)

`ORTHO-P1.2.7A`–`D` resolved targeted backend/test security gaps (`MAINT-004`, `MAINT-005`), verified Swagger UI browser rendering (`MAINT-009`), strengthened frontend transport cleanup and UI error-state tests, and completed full security/supply-chain verification across `7` cumulative modified tracked files (`0` untracked/staged) from `HEAD eadecee8c5dafcf895491b105c59f7e3e511616b`:

- **Previous Checkpoint Reconciled (`ORTHO-P1.2.6`):** `eadecee8c5dafcf895491b105c59f7e3e511616b` (`8`-path full-stack integration checkpoint, local & remote `origin/feature/1.2-application-foundation` synchronized, clean working tree at checkpoint, `develop` `0eb5409` & `main` `8393555` unchanged).
- **Security Hardening & Test Strengthening (`1.2.7B` & `1.2.7B-R2`, `5` implementation files):**
  - [config.py](file:///C:/Projects/OrthoOS/backend/app/core/config.py): Locked `Settings.app_description` with exact `Literal[...]` validation (`APPROVED_APP_DESCRIPTION`, closing `MAINT-004`).
  - [test_config.py](file:///C:/Projects/OrthoOS/tests/unit/test_config.py) & [test_health.py](file:///C:/Projects/OrthoOS/tests/integration/test_health.py): Reversible case-insensitive snapshot `ORTHOOS_*` isolation + `get_settings.cache_clear()` autouse fixtures, lazy `backend.app.main` import via `_create_isolated_app()`, fresh app instances, direct `Settings(**...)` / `model_validate` / env override rejection tests, OpenAPI `info.description` check, and reloaded `backend.app.main.app` ASGI verification (`MAINT-005`).
  - [client.test.ts](file:///C:/Projects/OrthoOS/frontend/src/api/client.test.ts) & [App.test.tsx](file:///C:/Projects/OrthoOS/frontend/src/App.test.tsx): Explicit per-request timer (`clearTimeout(timerId)`) & matching `abort` listener cleanup across all terminal paths (`HTTP 503`, `204`, non-JSON, malformed JSON, network/body failure, timeouts, cancellations, first-cause races), `4` defensive `response.json()` fallback cases, and safe HTTP `503` / timeout / invalid `VITE_API_BASE_URL` UI tests with `vi.unstubAllEnvs()`. Zero new dependencies.
- **Consolidated Verification (`1.2.7C-R1`):**
  - `165` combined passing tests (`82` backend `pytest` + `83` frontend `vitest`), `4/4` ambient-env child-process runs (`82/82` passed), Ruff/Mypy/TypeScript/ESLint/Prettier `exit 0`, Vite build (`32` modules: HTML `0.49 kB`, CSS `25.03 kB`, JS `258.07 kB`, gzip JS `78.44 kB`), `bandit -r backend` `0` findings (`bandit -r backend tests` `exit 1` with `129` reviewed test-only `B101`), `6/6` dependency audits `exit 0` (`2026-12-15T18:39:08+05:30`, `0` known vulns in audited scopes), live HTTP/CORS/`TrustedHost` matrix, live browser CORS allowed/denied (`MissingAllowOriginHeader` while backend returned HTTP `200`)/restored (`Retry`) lifecycle, `/docs` Swagger UI rendering (`MAINT-009`), and Python/Git multi-pattern + entropy secret scan (`92` considered, `89` scanned, `0` high-entropy, `4` benign synthetic test `CREDENTIAL_URL` hits, `0` confirmed secrets).

---

## Full-Stack Integration & Contrast Fix (`ORTHO-P1.2.6A`–`D` — `COMPLETE` at `eadecee`)

`ORTHO-P1.2.6A`–`D` wired the Overview dashboard to the validated `/api/v1/health` client (`useApiHealth` + `BackendApiStatus`), verified live full-stack browser behavior, and resolved a dark-mode button contrast transition defect across `8` cumulative paths from `HEAD 4466bada25f24f74f530cd9a634e42f23bc930b6`:

- **Previous Checkpoint Reconciled (`ORTHO-P1.2.5`):** `4466bada25f24f74f530cd9a634e42f23bc930b6` (`12` committed paths; local & remote `origin/feature/1.2-application-foundation` synchronized; clean working tree at checkpoint; `develop` `0eb5409` & `main` `8393555` unchanged).
- **Capabilities (`1.2.6A`–`B`):**
  - `frontend/src/hooks/useApiHealth.ts`: Overview-scoped React hook wrapping `fetchApiHealth` with discriminated states (`checking`, `connected`, `unavailable`, `error`), `isChecking` derived from state, synchronous `refresh` duplicate-request prevention, `AbortController` cleanup, stale-response guarding, `StrictMode` compatibility, zero polling or automatic retries, and zero requests from unrelated routes.
  - `frontend/src/components/BackendApiStatus.tsx` & `frontend/src/pages/Overview.tsx`: Live Backend API connectivity card (`Checking`, `Connected`, `Unavailable`, `Check failed`, manual `Refresh`/`Retry`, API liveness boundary `checkedAs: "api_liveness"` — not database, cloud AI, or clinical readiness). Zero new dependencies.
- **Verification & Contrast Correction (`1.2.6C` & `1.2.6C-R2`):**
  - `1.2.6C`: `77` backend `pytest` + `79` frontend `vitest` (`58` API client + `12` `useApiHealth.test.tsx` + `9` `App.test.tsx`) = `156` combined tests passed (`exit 0`), `tsc`/`eslint`/`prettier`/`vite build` `exit 0`, and live loopback browser verification (`127.0.0.1:4173` + `127.0.0.1:8000`) covering initial connection, backend failure recovery, route navigation, and `StrictMode`. Closes `1.2.5` deferred browser API execution & backend-unavailable checks (`VERIFIED`).
  - `1.2.6C-R2`: Replaced `transition-colors duration-[180ms]` on secondary outline buttons in `BackendApiStatus.tsx` (`120ms`) and `ui.tsx` (`180ms`) with `transition-[border-color]` (`index.css` unchanged), eliminating inverse foreground/background interpolation during theme toggles; enabled token ratios verified (`Refresh`/`Retry`: `17.85:1` Light / `14.85:1` Dark; Theme toggle: `16.30:1` Light / `13.35:1` Dark; Hover: `5.93:1` Light / `7.59:1` Dark); `79` frontend tests, `tsc`/`eslint`/`prettier` `exit 0`; Vite build `32` modules (`dist/index.html` `0.49 kB`, `index-CtdKIuD_.css` `25.03 kB`, `index-DLwncW-1.js` `258.07 kB`, gzip JS `78.44 kB`).
  - **Deferred to `1.2.7` / Limitations:** Automated browser console/network log capture, `getComputedStyle` extraction (token math + visual browser checks used instead), browser CORS denial, live `http`/`invalid_response` browser states, and `1.2.5D` explicit listener-removal test strengthening. `1.2.5D` audits & `bandit` were not re-run solely for `1.2.6`.

---

## Frontend–Backend Communication Foundation (`ORTHO-P1.2.5A`–`E` — `COMPLETE` at `4466bad`)

- **Checkpoint Baseline Reconciliation (`ORTHO-P1.2.4`):** Previous Phase `1.2.4` (`1.2.4A`–`E`) was committed and pushed at verified `HEAD` **`7120579f29e61232f5abc8fc1f39b9640580939b`** (`origin/feature/1.2-application-foundation` synchronized) covering **`38` paths** (`37` original paths plus `1` authorized `.gitattributes` exception adding `frontend/public/fonts/IBM-Plex-LICENSE.txt -text !eol` to preserve original CRLF bytes and upstream line `21` trailing whitespace).
- **Backend CORS Foundation (`ORTHO-P1.2.5B`, `4` modified paths):**
  - Updated [config.py](file:///C:/Projects/OrthoOS/backend/app/core/config.py) with immutable validated `cors_allowed_origins` defaulting to `("http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:4173", "http://localhost:4173")` (allowing validated subsets or empty tuple; rejecting wildcards, duplicates, regex, credentials, paths, trailing slashes, queries, fragments, unsupported ports/schemes, and `null`).
  - Updated [main.py](file:///C:/Projects/OrthoOS/backend/app/main.py) to register Starlette `CORSMiddleware` (`allow_methods=["GET"]`, `allow_headers=[]`, `allow_credentials=False`, `allow_origin_regex=None`, `allow_private_network=False`) only in `development` when `cors_allowed_origins` is non-empty, registered **before** `TrustedHostMiddleware` so `TrustedHostMiddleware` runs first on incoming requests.
  - Updated [test_config.py](file:///C:/Projects/OrthoOS/tests/unit/test_config.py) and [test_health.py](file:///C:/Projects/OrthoOS/tests/integration/test_health.py) adding `37` CORS/host tests (`77` backend tests total).
- **Frontend API Client Foundation (`ORTHO-P1.2.5C`, `6` new files):**
  - [config.ts](file:///C:/Projects/OrthoOS/frontend/src/api/config.ts): Resolves `VITE_API_BASE_URL` (default `http://127.0.0.1:8000`; exact pre-normalization match allowing only `http://127.0.0.1:8000` and `http://127.0.0.1:8000/`), `timeoutMs` (`5000ms` default, integer `1–30000ms`), and shared `ApiError` (`configuration | network | timeout | cancelled | http | invalid_response`).
  - [client.ts](file:///C:/Projects/OrthoOS/frontend/src/api/client.ts): Native `fetch`/`URL`/`AbortController` transport (`GET /api/v1/health`-only runtime guard, `Accept: application/json`, `credentials: "omit"`, `redirect: "error"`, `cache: "no-store"`, exact `application/json` media-type check, HTTP `200` check, cooperative headers + async body timeout, first-abort-cause win, guaranteed `finally` timer/listener cleanup).
  - [health.ts](file:///C:/Projects/OrthoOS/frontend/src/api/health.ts): Exposes `fetchApiHealth()` validating the exact 4-key plain JSON payload via `Reflect.get` and `Object.keys`, returning `checkedAs: "api_liveness"` (isolated from React UI until `1.2.6`).
  - Unit tests ([config.test.ts](file:///C:/Projects/OrthoOS/frontend/src/api/config.test.ts) `24`, [client.test.ts](file:///C:/Projects/OrthoOS/frontend/src/api/client.test.ts) `18`, [health.test.ts](file:///C:/Projects/OrthoOS/frontend/src/api/health.test.ts) `16`): `58` passing tests (`64` frontend tests total).
- **Live Verification & Deferred Browser Scope (`ORTHO-P1.2.5D`):**
  - `141` combined passing tests (`77` backend + `64` frontend), `4` Python dependency audits + `2` npm dependency audits (`0` vulns, `exit 0`), strict `ruff`/`mypy`/`tsc`/`eslint`/`prettier`/`vite build` (`exit 0`), `0` backend Bandit findings (`99` test-only `B101` accepted), and full `127.0.0.1:8000` `curl.exe` HTTP/CORS/`TrustedHost` suite passed.
  - **Deferred Checks (`DEFERRED`, not `PASSED`):** actual browser API client execution (`1.2.6`), backend-unavailable browser behavior (`1.2.6`), browser CORS denial (`1.2.7`), and initial browser render network verification (superseded by planned `1.2.6` integration; zero-fetch automated evidence preserved).
  - **Reviewed Exceptions:** partial explicit abort-listener cleanup coverage in `client.test.ts` (strengthen in `1.2.7`); automated browser JS evaluation unavailable (`webview_browser`); forced server termination with verified `0` remaining listeners (not graceful shutdown); existing jsdom Ctrl+click notice; pattern-only secret scan (`MAINT-008`).
- **Cumulative 12-Path Scope (`1.2.5B`–`E` from `HEAD 7120579`):** `6` modified tracked files (`backend/app/core/config.py`, `backend/app/main.py`, `tests/unit/test_config.py`, `tests/integration/test_health.py`, `README.md`, `docs/PROGRESS.md`) + `6` untracked files (`frontend/src/api/config.ts`, `client.ts`, `health.ts`, `config.test.ts`, `client.test.ts`, `health.test.ts`).

---

## Limited UI/UX Corrections & Final Verification (`ORTHO-P1.2.4E` — `COMPLETE`, `PASS_WITH_REVIEWED_EXCEPTIONS`)

- **Four Authorized Corrections (`CORR-001`–`CORR-004`):**
  - `CORR-001`: Removed `truncate` and added natural multi-line flex wrapping (`min-w-0 flex-1`, `whitespace-normal break-words`) for `"Orthopedic research intelligence"` inside the `248px` sidebar (`Brand.tsx`, `Navigation.tsx`) while preserving collapsed tablet rail (`64px`) and compact mobile branding.
  - `CORR-002`: Updated `MetricCard` and `StatusBadge` (`ui.tsx`) so titles span the full card width on Row 1 above the `—` value and non-wrapping `Not available` badge on Row 2.
  - `CORR-003`: Inspected compact bottom nav (`#0369A1` on `#0F172A` = `3.01:1`, failing `4.5:1`); introduced `--nav-active: #38BDF8` on `--bg-navigation` (`#0F172A`) yielding **`8.33:1`** WCAG contrast while keeping light-mode `--action-primary` `#0369A1` untouched, paired with visible top border (`border-t-2 border-nav-active`) and label underline non-color active indicators across both primary items and `More` (`index.css`, `Navigation.tsx`).
  - `CORR-004`: Replaced `"No local or cloud model evaluations are executed yet."` with `"Cloud model evaluations have not started."` in `Overview.tsx` while preserving the cloud-only inference policy.
- **Verification Summary:** `typecheck` (`exit 0`), `lint` (`exit 0`), `format:check` (`exit 0`), `vitest run` (`6 passed` in `2.20s`, `exit 0`), `vite build` (`27` modules, `dist/index.html` `0.49 kB`, CSS `24.10 kB`, JS `249.85 kB`, `exit 0`), full & runtime `npm audit --json` (`0` vulns, `exit 0`), controlled `127.0.0.1:5173` & `127.0.0.1:4173` HTTP smoke tests (`returncode 255`, `0` remaining listeners), headless webview UAT across `320/390/768/1024/1280/1440px` (`0` console errors, `0` external requests, JS eval subchecks `NOT RUN`), and `40/40` backend `pytest` regression (`exit 0`).

---

## Application Shell Implementation Summary (`ORTHO-P1.2.4D` — `TECHNICAL_ACCEPTANCE_WITH_REVIEWED_EXCEPTIONS`)

- **Shell Architecture & Bounded Routing (`router.ts`, `AppShell.tsx`, `Navigation.tsx`):** Bounded 7-route History API adapter supporting `/` (`Research overview`), `/plan` (`OrthoPlan`), `/atlas` (`OrthoAtlas`), `/evidence` (`OrthoEvidence`), `/analytics` (`OrthoAnalytics`), `/settings` (`Appearance settings`), `/about` (`About OrthoOS`), and unknown-route `404` (`NotFound`), using genuine `<a href>` links (`aria-current="page"`), preserved modified clicks (`Ctrl`/`Cmd`/`Shift`/middle-click), `popstate` support, `document.title` updates, skip link, and post-navigation focus movement to `#main-content h1`.
- **Responsive Breakpoints & Navigation:** Compact (`320–767px`: `4` cols, `16px` padding, `56px` header, fixed bottom bar with `Home`, `Plan`, `Atlas`, `Evidence`, and `Escape`-dismissible focus-restoring `More` menu for `Analytics`, `Settings`, `About`); Medium (`768–1199px`: `8` cols, `20px` padding, `64px` rail, `64px` header); Expanded (`1200px+` via `--breakpoint-xl: 75rem`: `12` cols, `24px` padding, `248px` sidebar, `64px` header).
- **Clinical Precision Assets & Persistence (`DESIGN_SYSTEM.md`, `Brand.tsx`, `theme.ts`):**
  - L1 Articulation SVG (`48x48` viewBox, `stroke-width: 2.8`, `#38BDF8` on navy) + favicon [orthoos.svg](file:///C:/Projects/OrthoOS/frontend/public/orthoos.svg).
  - Local SIL OFL 1.1 fonts: [inter-variable.woff2](file:///C:/Projects/OrthoOS/frontend/public/fonts/inter-variable.woff2) (`352,240` bytes, SHA-256 `693B77D4F32EE9B8BFC995589B5FAD5E99ADF2832738661F5402F9978429A8E3`) from `rsms/inter@v4.1` and [ibm-plex-mono-regular.woff2](file:///C:/Projects/OrthoOS/frontend/public/fonts/ibm-plex-mono-regular.woff2) (`49,248` bytes, SHA-256 `BA204497F16B6D334CEE9D1E963A831B73E3A56E1D6300A8489D18DF7214B350`) from `IBM/plex` `@ibm/plex-mono@2.5.0`.
  - Synchronized theme persistence (`orthoos.theme`, default `light`, safe fallback on invalid or throwing `localStorage`, storing no other user data).
- **Automated Tests & Checks (`vitest` / `tsc` / `eslint` / `prettier` / `vite build`):** `typecheck` `exit 0`, `lint` `exit 0`, `format:check` `exit 0`, `test` `6 passed` (`2.20s`, `exit 0` — temporary `1.2.4C` counter test intentionally superseded by shell/routing/persistence/keyboard/More-menu tests), `build` `exit 0` (`27` modules, `dist/index.html`, built CSS `23.61 kB`, JS `249.46 kB`).
- **Live Shell Smoke Tests (`127.0.0.1:5173` & `127.0.0.1:4173`):** Both controlled Node servers verified direct route refreshes (`/`, `/plan`, `/atlas`, `/evidence`, `/analytics`, `/settings`, `/about` -> `HTTP 200`), `/orthoos.svg` (`200`), `/fonts/*.woff2` (`200`), `Host: localhost` (`200`), `Host: evil.example` (`403`), `0` CORS headers, graceful `CTRL_BREAK_EVENT` + `y` shutdown (`returncode 255`), and `0` remaining listeners.
- **Automated Browser Verification (`NOT RUN` — Manual UAT for `1.2.4E`):** Automated browser tests did not run. Inspect `http://127.0.0.1:5173/` and `http://127.0.0.1:4173/` across `320`, `390`, `768`, `1024`, and `1440px` viewports in Chrome/Edge DevTools, verifying local `Inter` / `IBM Plex Mono` font loading, L1 logo crispness, responsive navigation + `More` menu keyboard `Escape`, Light/Dark reload persistence, zero horizontal overflow, and `0` console/network errors.

---

## Frontend Technology Foundation Summary (`ORTHO-P1.2.4C` — `COMPLETE` with Reviewed Exceptions, Git Checkpoint Deferred to `1.2.4E`)

- **Runtime Security Remediation (Option A Completed):** Product owner manually upgraded system Node.js from `v26.14.0` (affected by December 9, 2026 security advisories) to **`v26.15.0`** via official OpenJS Foundation installer `node-v26.15.0-x64.msi` (MSI SHA-256 `602cbdabc96eee5791ce5240c335d93932787ce746d35a48016ac16ddd734ca4`, Valid Authenticode signature, Publisher `CN=OpenJS Foundation`); bundled `npm.cmd` and `npx.cmd` `11.21.3` verified at `C:\Program Files\nodejs\`.
- **Exact Approved Direct Dependency Pins (`22` Total — Zero Carets/Tildes):**
  - **Runtime (`2`):** `react@19.3.1`, `react-dom@19.3.1`.
  - **Dev (`20`):** `vite@8.4.2`, `@vitejs/plugin-react@6.3.1`, `typescript@6.0.3` (`typescript@7.0.2` excluded by `typescript-eslint@8.75.0` peer `<6.1.0`), `@types/react@19.3.3`, `@types/react-dom@19.3.0`, `@types/node@26.6.11`, `tailwindcss@4.3.5`, `@tailwindcss/vite@4.3.5`, `eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.75.0`, `eslint-plugin-react-hooks@7.1.1`, `globals@17.15.0`, `prettier@3.10.2`, `vitest@5.1.2`, `jsdom@31.0.1`, `@testing-library/react@16.3.3`, `@testing-library/dom@10.4.2`, `@testing-library/jest-dom@8.0.0`, `@testing-library/user-event@14.6.14`.
- **Lockfile & Inventory Reconciliation:** `frontend/package-lock.json` (`lockfileVersion: 3`, SHA-256: `D7E77C956EEB331E0F0D9F664646064F8D2187AD0360879AD5ACCF208581AC75`, `0` deprecated packages, `0` RSC packages) resolves **`278`** non-root entries (`+1` root = `279`). Skipping **`36`** non-Windows `optionalDependencies` leaves **`242`** installed entries on Windows x64 (`242` verified by `npm.cmd audit signatures`, `242` distinct `name@version` entries & `0` invalid/missing/extraneous via `npm.cmd ls --all --json` [`exit 0`]), consisting of **`6`** `inBundle: true` entries inside `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/*` plus **`236`** separate tarball extractions (`added 236 packages` in `npm ci`). Including `1` root `orthoos-frontend@0.1.0` equals **`243`** (`audited 243 packages` in `npm ci` / `--package-lock-only`). Repeated `npm.cmd ci --ignore-scripts --strict-peer-deps --offline` returned `exit 0` with identical lockfile hash (limitation: no pre-repeat `npm.cmd ls --all --json` snapshot was captured prior to the repeat `npm ci`, only lockfile hash + post-repeat `npm.cmd ls --all --depth=0` + supplemental `npm.cmd ls --all --json`). Read-only advisory revalidation confirmed `v26.15.0` remains latest `26.x` LTS (`nodejs.org/dist/index.json`), npm bulk `{}` (`0`), and OSV batch `0` hits across all `22` direct pins + `npm@11.21.3`.
- **Configured Policies & Verification Page:** `frontend/.npmrc` enforces `registry=https://registry.npmjs.org/`, `strict-ssl=true`, `save-exact=true`, `engine-strict=true`, `strict-peer-deps=true`, `ignore-scripts=true`. Minimal verification page in `frontend/src/App.tsx` + `frontend/src/index.css` renders `OrthoOS`, `Precision meets discovery.`, `Frontend foundation`, non-removable research boundary banner, light/dark semantic color token proof (`#F5F7FA`/`#FFFFFF`/`#0369A1` light; `#0B1220`/`#172033`/`#38BDF8` dark), interactive counter, system font fallbacks (no `Inter`/`IBM Plex Mono` assets downloaded yet), and `Backend API communication is not implemented`.
- **Dev & Preview Smoke Tests:**
  - `npm.cmd run dev` (`127.0.0.1:5173`, `node.exe` PID `3920`): TCP OK, exclusive IPv4 loopback listener, HTTP `200` on `/`, `/src/main.tsx`, `/src/index.css`, `/@vite/client`, `Host: localhost:5173` `200`, `Host: evil.example:5173` `403`, no permissive CORS headers, graceful `CTRL_BREAK_EVENT` + batch `y` (`cmd.exe` wrapper `returncode 255`), `0` remaining listeners.
  - `npm.cmd run preview` (`127.0.0.1:4173`, `node.exe` PID `20684`): TCP OK, exclusive IPv4 loopback listener, HTTP `200` on `/`, built `/assets/index-D_OQgu7k.js` & `/assets/index-BYKrTUbv.css`, `Host: localhost:4173` `200`, `Host: evil.example:4173` `403`, no permissive CORS headers, graceful `CTRL_BREAK_EVENT` + batch `y` (`returncode 255`), `0` remaining listeners.
  - **Product-Owner Browser UAT (`1.2.4C`):** Completed and confirmed by product owner (tracked separately from unexecuted automated browser rendering).
  - **Manual Re-Inspection Steps (`1.2.4C` Baseline / `1.2.4D` Multi-Viewport):**
    ```powershell
    Set-Location C:\Projects\OrthoOS\frontend
    npm.cmd run dev   # or `npm.cmd run preview`
    # Open http://127.0.0.1:5173/ (or :4173/) in Chrome/Edge, toggle Light/Dark appearance,
    # test Tab + Enter/Space on the counter button, verify 0 DevTools console errors, and press Ctrl+C to stop.
    ```

---

## Maintenance Register (`MAINT-001`–`MAINT-009`)

| ID | Description | Status / Disposition |
| :--- | :--- | :--- |
| `MAINT-001` | Condensed historical Day 1 progress records | **RESOLVED (`1.2.4C`):** Granular `ORTHO-P1.1.1`–`P1.1.6` history restored from Git commit `eeb4eda` below. |
| `MAINT-002` | Outdated `README.md` technology heading | **RESOLVED (`1.2.4C`):** Split into `Installed & Verified Local Foundation` vs `Remaining Planned Architecture Baseline (Not Yet Installed)`. |
| `MAINT-003` | Generic process termination guidance | **RESOLVED (`1.2.4C`):** Updated README and PROGRESS run commands to prefer graceful `Ctrl+C` / `q` + Enter shutdown rather than generic termination commands. |
| `MAINT-004` | Environment-overridable research disclaimer in backend settings | **RESOLVED (`1.2.7D`):** Locked `Settings.app_description` using exact `Literal[...]` validation in `config.py`; verified via direct constructor, `model_validate`, `ORTHOOS_APP_DESCRIPTION` rejection, and `/openapi.json` checks. |
| `MAINT-005` | Backend configuration-test environment isolation | **RESOLVED (`1.2.7D`):** Added reversible case-insensitive snapshot `ORTHOOS_*` isolation, cache clears, lazy `backend.app.main` imports, fresh `create_app()` instances, and `4/4` passing ambient-env child-process verification. |
| `MAINT-006` | Python `3.12.10` and host `pip 25.0.1` security maintenance | **OPEN / `DEFER_WITH_REASON`:** Host base Python/pip upgrade required before public deployment or untrusted inputs (project `.venv` and `.tools/uv-venv` run isolated `pip 26.3`). |
| `MAINT-007` | Linux x86_64 runtime verification | **OPEN / `DEFER_WITH_REASON`:** Verified on Windows x64 only; Linux x86_64 execution deferred to Docker/CI engineering phases. |
| `MAINT-008` | Package provenance and secret-scanning coverage | **OPEN / `PARTIALLY_STRENGTHENED`:** Expanded read-only Python/Git workspace pattern + entropy scan passed (`0` confirmed secrets, `4` benign synthetic test fixtures); Git-history scanning, dedicated scanners, PEP 740/`132/242` npm provenance, and `Inter-4.1.zip` digest limitations remain. |
| `MAINT-009` | Swagger UI browser rendering not independently evidenced | **RESOLVED (`1.2.7D`):** Live interactive Swagger UI `/docs` visual rendering verified (`OrthoOS API`, `0.1.0`, `OAS 3.1`, `GET /api/v1/health`, `HealthResponse`); external CDN reliance (`cdn.jsdelivr.net` / `fastapi.tiangolo.com`), missing SRI, and offline unavailability remain future deployment considerations. |

---

## FastAPI Backend Foundation Summary (`ORTHO-P1.2.3` — `COMPLETE` at `8014eea`)

- **Backend Package Layout:** `backend/app/main.py` (`create_app`, `app`), `backend/app/core/config.py` (`Settings`, `get_settings`), `backend/app/api/router.py` (`api_router`), `backend/app/api/v1/health.py` (`GET /api/v1/health`), `backend/app/schemas/health.py` (`HealthResponse`).
- **Health Endpoint Contract (`GET /api/v1/health`, tag `System`):** Returns HTTP `200`, `application/json`, deterministic payload `{"status": "healthy", "service": "OrthoOS", "version": "0.1.0", "environment": "development"}`. Liveness only; no DB, AI, or telemetry exporter side effects (`opentelemetry-api==1.46.1` is transitive from `fastapi` with no exporters configured).
- **Approved Direct Dependencies Added:** Runtime `fastapi==0.165.2`, `uvicorn==0.56.0`, `pydantic==2.14.4`, `pydantic-settings==2.16.4`; Dev `httpx2==2.18.1` (alongside preserved `ruff==0.17.6`, `mypy==2.4.1`, `pytest==9.2.0`, `bandit==1.9.4`, `pip-audit==2.10.1`).
- **Transitive Dependency Delta & Lockfile:** `0` existing transitive packages changed versions; `18` new entries added (`annotated-doc==0.0.7`, `annotated-types==0.8.0`, `anyio==4.16.0`, `click==8.5.1`, `h11==0.16.0`, `httpcore2==2.18.1`, `httpx2-jsfetch==1.0` [emscripten-only], `opentelemetry-api==1.46.1`, `pydantic-core==2.50.5`, `python-dotenv==1.2.4`, `starlette==1.10.0`, `truststore==0.10.5`, `typing-inspection==0.4.5`, plus the `5` direct additions). Total `uv.lock` entries: `61` (`60` PyPI packages + `orthoos` virtual root; `59` installed on Windows). New `uv.lock` SHA-256: `9390807A9DD4D3EB6E9F4E060811A684DC750AD3D74D6170EBAA0CD497E91E06` (previous `ORTHO-P1.2.2` hash: `D61F0DAE90F62ED5C9BDF2A53FA13B66785629CA953ED14677186E88F9ED28FD`).
- **Complete Reproducible Sync, Verification & Server Commands (Windows PowerShell):**
  ```powershell
  $Root = "C:\Projects\OrthoOS"
  $UvExe = "$Root\.tools\uv-venv\Scripts\uv.exe"
  $VenvPython = "$Root\.venv\Scripts\python.exe"
  $PipAuditCache = "$Root\.cache\pip-audit"
  $env:VIRTUAL_ENV = "$Root\.venv"
  $env:UV_CACHE_DIR = "$Root\.cache\uv"

  # Dependency synchronization & consistency
  & $UvExe lock --check --python $VenvPython --no-python-downloads --no-managed-python --no-build --default-index https://pypi.org/simple
  & $UvExe sync --locked --active --python $VenvPython --no-python-downloads --no-managed-python --no-build --default-index https://pypi.org/simple
  & $UvExe pip check --python $VenvPython

  # Quality, type, test & security checks
  & $VenvPython -m pytest -v
  & $VenvPython -m ruff check backend tests
  & $VenvPython -m ruff format --check backend tests
  & $VenvPython -m mypy backend tests
  & $VenvPython -m bandit -r backend tests
  & $VenvPython -m bandit -r backend

  # Dependency vulnerability audits
  & $VenvPython -m pip_audit --local --strict --progress-spinner off --cache-dir $PipAuditCache
  & $VenvPython -m pip_audit --path "$Root\.tools\uv-venv\Lib\site-packages" --strict --progress-spinner off --cache-dir $PipAuditCache
  & $UvExe export --format requirements.txt --all-groups --no-emit-project --locked -o "$Root\.tools\audit\p123-locked-requirements.txt"
  & $VenvPython -m pip_audit -r "$Root\.tools\audit\p123-locked-requirements.txt" --require-hashes --disable-pip --strict --progress-spinner off --cache-dir $PipAuditCache

  # Manual server start (loopback only) — press Ctrl+C in the foreground shell to stop gracefully
  & $VenvPython -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers
  ```

---

## Python Engineering Foundation Summary (`ORTHO-P1.2.2` — `COMPLETE` at `77ca69e`)

- **Adopted Virtual Environment:** `C:\Projects\OrthoOS\.venv` (`Python 3.12.10`, `include-system-site-packages = false`, `sys.prefix != sys.base_prefix == True`, base `C:\Users\navya\AppData\Local\Programs\Python\Python312\python.exe`).
- **Isolated `uv` Tooling:** `C:\Projects\OrthoOS\.tools\uv-venv\Scripts\uv.exe` (`uv 0.13.13`), offline-verified `pip==26.3` in `.tools\uv-venv`, and `.venv` `pip==26.3` retained for `pip-audit`.

---

## Verified Environment & Hardware Baseline (`ORTHO-P1.2.1` — `COMPLETE` at `81cc0ec`)

- **Hardware & OS:** Acer Predator PHN16-71, 13th Gen Intel Core i7-13700HX (`16` cores / `24` logical), `15.73 GB` RAM, `272 GB` free `C:`, Windows 11 Home Single Language `10.0.26300` x64, PowerShell 5.1.
- **CLIs & Containers:** Git `2.56.1.windows.2`, Python `3.12.10`, Node.js `v26.14.0`, `npm.cmd`/`npx.cmd` `11.21.3`, `gh` `2.106.1`, VS Code `1.149.0` (`code.cmd`), WSL `3.0.5.0` (`Ubuntu 26.04.1 LTS`), Docker Desktop `4.101.0` / Engine `29.10.1` (`desktop-linux`, Compose `v5.8.1`).

---

## Verified Day 1 Baseline Metrics

- **Files integrated (`PR #1` & `PR #2`):** `31` (`14` governance/documentation/config files + `17` `.gitkeep` directory placeholders)
- **Architecture Decision Records (`docs/DECISIONS.md`):** `9` (`ADR-001` through `ADR-009`, all `APPROVED`)
- **Planned Functional Requirements (`docs/SPEC.md`):** `29` (`FR-001` through `FR-029`, all `PLANNED`)
- **Planned Non-Functional Requirements (`docs/SPEC.md`):** `9` (`NFR-001` through `NFR-009`, all `PLANNED`)
- **Cloud Expenditure & Deployed Models:** `\$0` cloud spend, `0` cloud resources provisioned, `0` AI models deployed

---

## Phase History

| Date | Phase ID | Summary | Status | Git Ref |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-07 | `ORTHO-P1.1.1` | Repository initialization (`README.md`, `main` & `develop` baseline) | `COMPLETE` | `8393555` |
| 2026-12-07 | `ORTHO-P1.1.2` | Governance branch setup (`feature/1.1-governance`) and pre-scaffold alignment | `COMPLETE` | `8393555` |
| 2026-12-07 | `ORTHO-P1.1.3` | Initial governance, documentation, and context engineering scaffold | `PASS_AFTER_REVISION` | `479c267` |
| 2026-12-07 | `ORTHO-P1.1.3-R1` | Architecture & governance refinement (cloud-only AI, Day 15+ MLOps specs, single ADLS Gen2 + Medallion + Snowflake/Fabric, ADR-003–009) | `APPROVED` | `479c267` |
| 2026-12-07 | `ORTHO-P1.1.4` | Final architecture approval (`ADR-003`–`ADR-009`), final clarifications, and acceptance verification | `APPROVED` | `479c267` |
| 2026-12-07 | `ORTHO-P1.1.5-A` | Limited governance clarifications on `ADR-001` regulatory obligations and `ADR-002` residual privacy risks | `APPROVED` | `479c267` |
| 2026-12-07 | `ORTHO-P1.1.5` | Phase 1.1 GitHub integration checkpoint (`PR #1` merged to `develop`, local & remote `develop` synchronized) | `COMPLETE` | `89be055` |
| 2026-12-07 | `ORTHO-P1.1.6` | Day 1 closure documentation & PR #2 merge to `develop` | `COMPLETE` | `eeb4eda` -> `0eb5409` |
| 2026-12-08 | `ORTHO-P1.2.1` | Day 2 environment readiness, WSL/Docker/CLI verification, `.gitattributes` policy | `COMPLETE` | `81cc0ec` |
| 2026-12-08 | `ORTHO-P1.2.2` | Python engineering foundation (`uv 0.13.13`, `.venv` adoption, `pyproject.toml`, `uv.lock`, foundation tests) | `COMPLETE` | `77ca69e` |
| 2026-12-08 | `ORTHO-P1.2.3` | FastAPI backend engineering (`backend/app/`, `GET /api/v1/health`, `40` tests, `ruff`, `mypy`, `bandit`, `pip-audit`, live `127.0.0.1:8000` smoke test + cleanup) | `COMPLETE` (`PASS_WITH_REVIEWED_EXCEPTIONS`) | `8014eea` |
| 2026-12-09 | `ORTHO-P1.2.4A` | Clinical Precision brand identity | `APPROVED` | — |
| 2026-12-09 | `ORTHO-P1.2.4B` | Clinical Precision Design System V1.0 | `APPROVED` | — |
| 2026-12-09 | `ORTHO-P1.2.4C` | Frontend technology foundation (Node.js `v26.15.0`, React `19.3.1`, Vite `8.4.2`, TS `6.0.3`, Tailwind `4.3.5`, Vitest `5.1.2`, dev/preview HTTP smoke tests; product-owner browser UAT confirmed) | `COMPLETE` (`PASS_WITH_REVIEWED_EXCEPTIONS`; Git checkpoint folded into `7120579`) | `7120579` |
| 2026-12-09 | `ORTHO-P1.2.4D` | Application shell implementation (`AppShell`, 7-route History API router + 404, L1 SVG/favicon, local `Inter`/`IBM Plex Mono` fonts, `orthoos.theme` persistence, `6` tests, dev/preview smoke tests, `DESIGN_SYSTEM.md`; `6` existing frontend files + `README`/`PROGRESS` updated) | `COMPLETE` (`PASS_WITH_REVIEWED_EXCEPTIONS`; Git checkpoint folded into `7120579`) | `7120579` |
| 2026-12-09 | `ORTHO-P1.2.4E` | Limited UI/UX corrections (`CORR-001`–`004`), `6` tests, dev/preview smoke tests, `0`-vuln npm audits, `6` viewports verified by browser subagent + `7` manual browser checks; `.gitattributes` `IBM-Plex-LICENSE.txt -text !eol` rule added (`38` committed paths; local & remote synchronized) | `COMPLETE` (`PASS_WITH_REVIEWED_EXCEPTIONS`) | `7120579` |
| 2026-12-14 | `ORTHO-P1.2.5A` | Frontend–backend communication preflight & contract design | `ACCEPTED` | — |
| 2026-12-14 | `ORTHO-P1.2.5B` | Backend development-only CORS (`CORSMiddleware` + typed `cors_allowed_origins` + `TrustedHostMiddleware` ordering + `37` CORS tests; `77` backend tests) | `ACCEPTED_WITH_REVIEWED_EXCEPTIONS` | Uncommitted (`4` backend files) |
| 2026-12-14 | `ORTHO-P1.2.5C` | Frontend API client (`frontend/src/api/`: `config.ts`, `client.ts`, `health.ts`, `58` unit tests; isolated from React UI) | `ACCEPTED_WITH_REVIEWED_EXCEPTIONS` | Uncommitted (`6` new frontend files) |
| 2026-12-14 | `ORTHO-P1.2.5D` | Live `127.0.0.1:8000` HTTP/CORS verification, `141` combined tests, `4` Python + `2` npm audits (`0` vulns); browser checks deferred to `1.2.6`/`1.2.7` | `ACCEPTED_WITH_DEFERRED_BROWSER_VERIFICATION` | — |
| 2026-12-14 | `ORTHO-P1.2.5E` | API communication documentation closure (`README.md`, `docs/PROGRESS.md`; `12` cumulative paths) | `COMPLETE` (Pushed `4466bad`) | `4466bad` |
| 2026-12-15 | `ORTHO-P1.2.6A` | Full-stack integration preflight & Overview health hook/UI architecture design | `ACCEPTED` | — |
| 2026-12-15 | `ORTHO-P1.2.6B` | Overview `useApiHealth` hook, `BackendApiStatus` UI component & `21` unit/UI tests (`79` frontend tests) | `ACCEPTED` | Uncommitted (`5` files) |
| 2026-12-15 | `ORTHO-P1.2.6C` | Combined regression (`156` tests: `77` backend + `79` frontend) & live loopback full-stack browser verification | `ACCEPTED` | — |
| 2026-12-15 | `ORTHO-P1.2.6C-R2` | Dark-mode contrast fix (`transition-[border-color]` in `BackendApiStatus.tsx` & `ui.tsx`; `79` frontend tests; `32`-module Vite build) | `ACCEPTED_WITH_REVIEWED_LIMITATIONS` | Uncommitted (`6` implementation paths) |
| 2026-12-15 | `ORTHO-P1.2.6D` | Full-stack integration documentation closure (`README.md`, `docs/PROGRESS.md`; `8` cumulative paths) | `COMPLETE` (Pushed `eadecee`) | `eadecee` |
| 2026-12-15 | `ORTHO-P1.2.7A` | Security readiness & maintenance assessment (`MAINT-004`–`009` & deferred test gap audit) | `ACCEPTED` | — |
| 2026-12-15 | `ORTHO-P1.2.7B` | Targeted security corrections (`MAINT-004`/`005`) & frontend cleanup/fallback/error-state test strengthening (`5` tracked files) | `ACCEPTED` | Uncommitted (`5` files) |
| 2026-12-15 | `ORTHO-P1.2.7B-R2` | Import-time test-isolation refinement (`tests/integration/test_health.py` lazy import + reloaded ASGI coverage; `4/4` child-process env matrix) | `ACCEPTED` | Uncommitted (`5` files) |
| 2026-12-15 | `ORTHO-P1.2.7C-R1` | Consolidated verification (`165` tests, `6/6` audits `exit 0`, Bandit, live HTTP/browser CORS denial, `/docs` Swagger, entropy/pattern secret scan) | `ACCEPTED` | — |
| 2026-12-15 | `ORTHO-P1.2.7D` | Consolidated security documentation closure (`README.md`, `docs/PROGRESS.md`; `MAINT-004`/`005`/`009` resolved -> `6` resolved / `3` open) | `COMPLETE` (Pushed `66bdb26`) | `66bdb26` |
| 2026-12-15 | `ORTHO-P1.2.8A` | Cumulative Day 2 branch & PR merge readiness review (`65` unique paths across `7` commits; `0` behind `develop`) | `ACCEPTED` | — |
| 2026-12-16 | `ORTHO-P1.2.8B` | Final Day 2 documentation reconciliation & PR draft preparation (`README.md`, `docs/PROGRESS.md`; `66bdb26` reconciled) | `PENDING_FINAL_REVIEW` (`Documentation checkpoint: PENDING_MANUAL_COMMIT_AND_PUSH`) | Uncommitted (`2` docs) |
| — | `ORTHO-P1.2.8C` | Day 2 — GitHub PR creation, mergeability check & merge to `develop` | `LOCKED_PENDING_CHECKPOINT` | — |
| — | `ORTHO-P1.2.8D` | Day 2 — Post-merge closure verification & Day 3 unlock gate | `LOCKED` | — |

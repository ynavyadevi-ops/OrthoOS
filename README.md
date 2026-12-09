# OrthoOS

> **Research & Educational Prototype Only**
> OrthoOS is a non-clinical orthopedic AI research and educational platform prototype. It is **not** a validated medical device and must **never** be used for clinical diagnosis, treatment planning, or real patient care.

---

## Project Overview

**OrthoOS** is a 30-day multidisciplinary engineering capstone project (December 2–31, 2026) designed to build a modular, Azure-hosted orthopedic AI research and educational MVP. It combines local-first web/API engineering with cloud-only AI inference, medical imaging workflows (for educational/experimental use), 3D anatomical visualization, Medallion data engineering, Azure cloud architecture, and DevOps practices.

### Current Status

- **Phase:** `ORTHO-P1.2.4E` — Frontend & Application Shell Closure (`COMPLETE` [`PASS_WITH_REVIEWED_EXCEPTIONS`]; `ORTHO-P1.2.4A`–`E` technically complete and product-owner approved; `Git checkpoint`: `PENDING_MANUAL_COMMIT_AND_PUSH`; `ORTHO-P1.2.5`: `LOCKED_PENDING_CHECKPOINT`; Day 2 `IN_PROGRESS`)
- **Implementation Status:**
  - **Backend (`ORTHO-P1.2.3` at `8014eea`):** Modular FastAPI backend (`backend/app/` with `create_app`, typed `Settings` via `ORTHOOS_*`, `TrustedHostMiddleware`, `GET /api/v1/health` liveness route, `/docs`, `/openapi.json`), `uv.lock`, and `40` passing `pytest` tests preserved unchanged.
  - **Frontend Shell (`ORTHO-P1.2.4C`–`1.2.4E`, `37` cumulative paths):** Responsive Clinical Precision application shell (`AppShell`, compact `320–767px` bottom nav using `#38BDF8` on `#0F172A` [`8.33:1` contrast] with underline + top border indicator and accessible `More` menu, `64px` rail at `768–1199px`, `248px` sidebar with unwrapped natural brand subtitle at `1200px+`), L1 Articulation SVG mark + [orthoos.svg](file:///C:/Projects/OrthoOS/frontend/public/orthoos.svg), locally bundled SIL OFL `Inter` v4.1 variable & `IBM Plex Mono` Regular `2.5.0` WOFF2 fonts, complete light/dark token system persisted via `orthoos.theme`, bounded 7-route History API navigation + 404 fallback, persistent research boundary banner, Overview dashboard (`—` / `Not available` with full-width metric titles above value/status rows and `"Cloud model evaluations have not started."`), `4` accepted UI/UX corrections (`CORR-001`–`CORR-004`), `6` passing Vitest tests, strict `tsc`/`eslint`/`prettier` checks, clean Vite production build, `0` known vulnerabilities in full and runtime-only npm audits, live `127.0.0.1:5173` / `127.0.0.1:4173` smoke tests, `6` viewport widths (`320/390/768/1024/1280/1440px`) verified by headless browser subagent, and all `7` remaining manual browser checks confirmed passed by the product owner.
  - **Explicit Exclusions:** No authentication, database operations, uploads, medical imaging processing, Three.js, real analytics, RAG, AI inference, backend API calls, CORS, Vite proxy, or cloud resources (`0`) exist yet. All actual AI inference remains cloud-only.
- **Target Timeline:** 30 days (December 2–31, 2026)
- **Target Cloud Host:** Microsoft Azure (planned)

---

## Planned Product Modules

All modules listed below are **PLANNED** and not yet implemented:

| Module | Planned Purpose |
| :--- | :--- |
| **OrthoPlan** | X-ray, CT, and MRI study organization, supported viewing (`pydicom` / Cornerstone3D), and clearly labeled experimental imaging analysis via **authenticated remote cloud endpoints** (no local model weights or local CPU/GPU inference). |
| **OrthoAtlas** | Interactive `Three.js` educational 3D anatomical and fracture reference visualization (illustrative only; not patient-specific reconstructions). |
| **OrthoEvidence** | Evidence-grounded orthopedic literature retrieval and citation-based RAG (`LangChain`, `pgvector`, provider-agnostic remote LLM and embedding cloud endpoints). |
| **OrthoAnalytics** | Operational, pipeline, and AI evaluation/performance analytics (`ADF -> ADLS Gen2 -> Azure Databricks Delta Lake Medallion -> curated Gold datasets` + `Power BI`, plus `Snowflake` and `Microsoft Fabric` as optional runtime integrations / required time-boxed learning objectives subject to account eligibility, budget, and technical feasibility). |
| **Controlled Agent Workflows** | Stateful, human-reviewed agent workflows (`LangGraph` + `LangSmith` observability) for literature retrieval and simulated educational case preparation. |

---

## Installed & Verified Local Foundation (`ORTHO-P1.2.1`–`ORTHO-P1.2.4E`)

> **Implemented Local Runtime & Toolchains:** Core development tooling (`Git 2.56.1.windows.2`, `Python 3.12.10` in adopted `.venv`, isolated `uv 0.13.13` in `.tools/uv-venv`, remediated `Node.js v26.15.0` via verified OpenJS Foundation MSI, `npm.cmd`/`npx.cmd 11.21.3`, `WSL 2 Ubuntu 26.04.1 LTS`, `Docker Desktop 4.101.0` / Engine `29.10.1`), locked FastAPI backend (`fastapi==0.165.2`, `uvicorn==0.56.0`, `pydantic==2.14.4`, `pydantic-settings==2.16.4`, dev `ruff`/`mypy`/`pytest`/`bandit`/`pip-audit`/`httpx2`; `61` `uv.lock` entries), and locked React/TypeScript/Vite/Tailwind frontend shell (`22` unchanged exact direct npm pins, `278` `package-lock.json` entries, `242` installed Windows x64 packages [`236` unpacked tarballs + `6` bundled WASI entries, `36` non-Windows optional skipped], `243` root-inclusive `npm ci` audited packages, `0` RSC packages, `npm ls --all --json` `exit 0`, full & runtime `npm audit --json` `0` vulns `exit 0`) are installed and tested on loopback (`127.0.0.1`), with `6` frontend + `40` backend tests passing, `6` viewports verified by automated browser subagent, and all `7` remaining manual browser checks confirmed passed by the product owner. **Preserved reviewed exceptions & limitations:** `bandit -r backend tests` returns exit `1` solely due to `51` reviewed test-only `B101` assertions (`bandit -r backend` exit `0`); Python `3.12.10` and global system `pip 25.0.1` remain open maintenance items (`MAINT-006`); Swagger `/docs` CDN rendering (`MAINT-009`) remains `NOT RUN` automatically; within automated browser checks, JS evaluation (`getComputedStyle` DOM `rgb()`, `document.fonts`, `200%` scaling) was `NOT RUN` (covered instead by product-owner manual browser confirmation, kept distinct from automated browser evidence); prior exceptions (missing pre-repeat recursive `npm ls --all --json` comparison, `132/242` npm packages & `4` Python packages missing provenance attestations, missing `Inter-4.1.zip` upstream release digest, advisory-recheck timing limitation, upstream `IBM-Plex-LICENSE.txt` line `21` whitespace preservation, and Windows wrapper shutdown return codes `255` dev/preview / `3` Uvicorn) remain preserved; and Linux runtime verification (`MAINT-007`) remains pending.

### Running & Verifying Locally (`127.0.0.1` Loopback Only)

```powershell
# Backend liveness server (127.0.0.1:8000) — press Ctrl+C in the foreground shell to stop gracefully
C:\Projects\OrthoOS\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers

# Frontend reproducible install & checks (PowerShell requires npm.cmd / npx.cmd)
Set-Location C:\Projects\OrthoOS\frontend
npm.cmd ci --ignore-scripts --strict-peer-deps
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd run test
npm.cmd run build

# Frontend dev (127.0.0.1:5173) or production preview (127.0.0.1:4173) — press Ctrl+C (or `q` + Enter in Vite CLI) to stop gracefully
npm.cmd run dev
npm.cmd run preview
```

---

## Remaining Planned Architecture Baseline (Not Yet Installed)

> These technologies remain **PLANNED** for upcoming phases and are **not** installed or implemented. Architecture approval (`ADR-001`–`ADR-009`) does not authorize paid cloud provisioning, GPU deployment, model downloads, actual local AI inference, or unapproved future phases.

- **Frontend (Future Phases):** Three.js, Cornerstone3D, and functional module workspaces (`OrthoPlan`, `OrthoAtlas`, `OrthoEvidence`, `OrthoAnalytics`)
- **Backend (Future Phases):** SQLAlchemy, Alembic
- **Database & Vector Store:** PostgreSQL with `pgvector`
- **AI Hosting & Integration (Cloud-Only Inference):** All actual AI inference (medical models, general LLMs, and embedding models) runs through remote cloud endpoints (`LangChain`, `LangGraph`, `LangSmith`, `pydicom`); Approach A (Azure ML, Microsoft Foundry, or Hugging Face Inference Endpoints) or Approach B (cloud GPU serving via `vLLM` / `SGLang`); candidate models for Day 15+ evaluation: **MedGemma**, **LingSante** (with **Lingshu** and **Hulu-Med** as alternatives); local deterministic mocks are permitted exclusively for automated testing and never represented as real inference
- **Data Engineering & Analytics:** Single proposed **ADLS Gen2** storage account (isolated containers), **Azure Data Factory**, **Azure Databricks** (PySpark, Delta Lake Bronze/Silver/Gold Medallion), **Power BI**, plus **Snowflake** and **Microsoft Fabric** as optional runtime integrations and required time-boxed learning objectives (subject to account eligibility, budget, and technical feasibility)
- **Infrastructure & DevOps:** Docker (may be introduced in Phase 1.2+), GitHub Actions, Azure Container Apps

---

## Repository Structure (Current Scaffold)

```text
OrthoOS/
├── .github/workflows/          # Planned CI/CD workflows (placeholder)
├── ai/
│   ├── agents/                 # Planned controlled agent workflows (placeholder)
│   ├── evaluations/            # Planned RAG & model evaluation suites (placeholder)
│   ├── imaging/                # Planned DICOM sanitization & remote imaging client (placeholder)
│   ├── prompts/                # Planned versioned prompt templates (placeholder)
│   └── rag/                    # Planned citation-based RAG pipeline (placeholder)
├── analytics/                  # Planned BI models & analytics scripts (placeholder)
├── backend/
│   ├── .gitkeep                # Placeholder preserved
│   ├── __init__.py
│   └── app/
│       ├── __init__.py
│       ├── main.py             # FastAPI create_app factory & TrustedHostMiddleware
│       ├── api/
│       │   ├── __init__.py
│       │   ├── router.py       # Versioned API router composition
│       │   └── v1/
│       │       ├── __init__.py
│       │       └── health.py   # GET /api/v1/health liveness endpoint
│       ├── core/
│       │   ├── __init__.py
│       │   └── config.py       # Typed Pydantic Settings (ORTHOOS_*)
│       └── schemas/
│           ├── __init__.py
│           └── health.py       # Typed HealthResponse schema
├── data_engineering/
│   ├── azure_data_factory/     # Planned ADF pipeline definitions (placeholder)
│   ├── data_quality/           # Planned data validation checks (placeholder)
│   ├── databricks/             # Planned PySpark Medallion notebooks/jobs (placeholder)
│   ├── fabric/                 # Planned time-boxed Fabric integration (placeholder)
│   └── snowflake/              # Planned time-boxed Snowflake integration (placeholder)
├── docs/                       # Canonical project governance, specs, and logs
├── frontend/
│   ├── .gitkeep                # Placeholder preserved
│   ├── .npmrc                  # Registry, TLS, strict engine/peer, ignore-scripts policies
│   ├── .prettierignore         # Generated artifact exclusions for Prettier
│   ├── .prettierrc.json        # Code formatting rules
│   ├── eslint.config.js        # ESLint 10 flat config (TS + React Hooks)
│   ├── index.html              # App shell HTML + orthoos.svg favicon (no remote fonts/scripts)
│   ├── package.json            # Exact direct pins (React 19, Vite 8, TS 6, Tailwind v4, Vitest 5)
│   ├── package-lock.json       # Reproducible lockfile (278 resolved entries)
│   ├── tsconfig.json           # Root TS solution references
│   ├── tsconfig.app.json       # Strict app & test TypeScript configuration
│   ├── tsconfig.node.json      # Strict Vite/Vitest config TypeScript configuration
│   ├── vite.config.ts          # 127.0.0.1:5173/4173, strict allowedHosts, cors: false
│   ├── vitest.config.ts        # jsdom test configuration
│   ├── public/
│   │   ├── orthoos.svg         # Approved L1 Articulation SVG favicon (#38BDF8 on #0F172A)
│   │   └── fonts/              # Local WOFF2 web fonts + SIL OFL 1.1 license texts
│   │       ├── ibm-plex-mono-regular.woff2
│   │       ├── IBM-Plex-LICENSE.txt
│   │       ├── inter-variable.woff2
│   │       └── Inter-LICENSE.txt
│   └── src/
│       ├── App.tsx             # Bounded 7-route shell orchestrator & shared theme state
│       ├── App.test.tsx        # Automated Vitest/RTL shell, routing, theme, and a11y tests
│       ├── index.css           # Tailwind v4 tokens, @font-face, focus/motion & responsive rules
│       ├── main.tsx            # Pre-render theme sync + React root mount
│       ├── router.ts           # Bounded 7-route History API adapter
│       ├── theme.ts            # `orthoos.theme` persistence helper with safe fallback
│       ├── components/
│       │   ├── AppShell.tsx    # Skip link, sticky header, disclaimer, responsive content grid
│       │   ├── Brand.tsx       # L1 Articulation inline SVG mark & accessible wordmark
│       │   ├── Navigation.tsx  # Sidebar (1200px+), rail (768–1199px), bottom+More (<768px)
│       │   └── ui.tsx          # StatusBadge, MetricCard, SurfaceCard, AppLink, ThemeToggle, Disclaimer
│       ├── pages/
│       │   ├── About.tsx       # Scope, safety boundaries, font attribution & SPA fallback note
│       │   ├── ModulePage.tsx  # Accent-coded placeholder pages (Plan, Atlas, Evidence, Analytics)
│       │   ├── NotFound.tsx    # Accessible 404 route with return link
│       │   ├── Overview.tsx    # Honest unavailable metrics, module links, availability panel
│       │   └── Settings.tsx    # Synchronized Light/Dark preference controls (`orthoos.theme`)
│       └── test/
│           └── setup.ts        # jest-dom Vitest setup + history/storage cleanup hooks
├── infrastructure/             # Planned IaC and container configs (placeholder)
├── scripts/                    # Planned local developer helper scripts (placeholder)
├── tests/
│   ├── .gitkeep                # Placeholder preserved
│   ├── integration/
│   │   └── test_health.py      # Phase 1.2.3 health, host, Swagger & OpenAPI tests
│   └── unit/
│       ├── test_config.py      # Phase 1.2.3 Pydantic Settings unit tests
│       └── test_python_foundation.py  # Phase 1.2.2/1.2.3 Python foundation tests
├── .env.example                # Non-secret environment variable template
├── .gitattributes              # Cross-platform line-ending policy (LF/CRLF)
├── .gitignore                  # Secret, dataset, build, and cache exclusions
├── .python-version             # Pinned Python series (3.12)
├── pyproject.toml              # Project metadata & locked dev tool configuration
├── uv.lock                     # Cross-platform reproducible lockfile
├── AGENTS.md                   # Canonical shared AI agent governance rules
├── CLAUDE.md                   # Pointer to shared agent governance rules
└── GEMINI.md                   # Pointer to shared agent governance rules
```

---

## Documentation Index

Read these documents in order before proposing or writing code:

1. [AGENTS.md](file:///C:/Projects/OrthoOS/AGENTS.md) — Canonical rules for all AI coding agents working in this repository.
2. [docs/PROGRESS.md](file:///C:/Projects/OrthoOS/docs/PROGRESS.md) — Current phase, implementation status, approval gates, and next permitted action.
3. [docs/APP.md](file:///C:/Projects/OrthoOS/docs/APP.md) — Product vision, users, problems, modules, intended use, exclusions, and success criteria.
4. [docs/SPEC.md](file:///C:/Projects/OrthoOS/docs/SPEC.md) — Uniquely numbered functional and non-functional requirements (`PLANNED`).
5. [docs/ARCHITECTURE.md](file:///C:/Projects/OrthoOS/docs/ARCHITECTURE.md) — System components, cloud-only AI hosting, primary Medallion data pipeline, and boundaries.
6. [docs/DECISIONS.md](file:///C:/Projects/OrthoOS/docs/DECISIONS.md) — Architecture Decision Records (`PROPOSED` vs `APPROVED`).
7. [docs/SECURITY.md](file:///C:/Projects/OrthoOS/docs/SECURITY.md) — Security controls, remote inference auth, upload validation, RBAC, and cloud cost/quota controls.
8. [docs/DATA_GOVERNANCE.md](file:///C:/Projects/OrthoOS/docs/DATA_GOVERNANCE.md) — Synthetic/de-identified data rules, DICOM safety, licensing, and AI data boundaries.
9. [docs/DESIGN_SYSTEM.md](file:///C:/Projects/OrthoOS/docs/DESIGN_SYSTEM.md) — Clinical Precision Design System V1.0 specification, tokens, font hashes, and component state contracts.
10. [docs/LEARNING_LOG.md](file:///C:/Projects/OrthoOS/docs/LEARNING_LOG.md) — Product owner's daily engineering learning guide and personal notes template.

---

## Safety, Privacy & Compliance Notice

- **No Real Patient Data:** Real Protected Health Information (PHI) or Personally Identifiable Information (PII) must never be uploaded, processed, sent to external AI providers, or committed to this repository.
- **No Unlicensed Datasets or Local Model Weights:** Proprietary literature, restricted imaging datasets, and model weight binaries must never be downloaded locally or committed to GitHub.
- **No Hardcoded Secrets:** Copy `.env.example` to a local `.env` file when implementation begins; never commit `.env` or credential files.
- **Approval-Gated Workflow:** Architecture approval does not authorize cloud spending, GPU provisioning, model downloads, or future-phase implementation. All phase transitions and cloud spending require explicit product-owner authorization in [docs/PROGRESS.md](file:///C:/Projects/OrthoOS/docs/PROGRESS.md).

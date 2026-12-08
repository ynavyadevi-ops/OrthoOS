# OrthoOS

> **Research & Educational Prototype Only**
> OrthoOS is a non-clinical orthopedic AI research and educational platform prototype. It is **not** a validated medical device and must **never** be used for clinical diagnosis, treatment planning, or real patient care.

---

## Project Overview

**OrthoOS** is a 30-day multidisciplinary engineering capstone project (December 2–31, 2026) designed to build a modular, Azure-hosted orthopedic AI research and educational MVP. It combines local-first web/API engineering with cloud-only AI inference, medical imaging workflows (for educational/experimental use), 3D anatomical visualization, Medallion data engineering, Azure cloud architecture, and DevOps practices.

### Current Status

- **Phase:** `ORTHO-P1.2.2` — Day 2 Python Engineering Foundation (`TECHNICALLY_APPROVED`; `ORTHO-P1.2.2 Git checkpoint`: `PENDING`; Day 1 `COMPLETE` via `PR #1` `89be055` and `PR #2` `0eb5409`; `ORTHO-P1.2.1` `COMPLETE` at `81cc0ec`; Day 2 `IN_PROGRESS`; `ORTHO-P1.2.3` `PENDING_AUTHORIZATION`)
- **Implementation Status:** Governance documentation, line-ending policy (`.gitattributes`), Python engineering foundation (`pyproject.toml`, `.python-version`, `uv.lock`, isolated `uv 0.13.13` in `.tools/uv-venv`, adopted `.venv` with `Python 3.12.10`), and `tests/unit/test_python_foundation.py` (`7` foundation tests passing) only (**no application functionality, no runtime dependencies, no AI pipelines, no databases, no deployed AI models, and `0` cloud resources exist yet**). All actual AI inference remains cloud-only.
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

## Planned Technology Baseline (Not Yet Installed)

> These technologies represent the planned architecture baseline as of `ORTHO-P1.2.2` (`TECHNICALLY_APPROVED`, `Git checkpoint: PENDING`). Core local toolchains (Git `2.56.1.windows.2`, Python `3.12.10` in adopted `.venv`, isolated `uv 0.13.13` in `.tools/uv-venv`, Node.js `v26.14.0`, `npm.cmd`/`npx.cmd` `11.21.3`, WSL 2 Ubuntu `26.04.1 LTS`, and Docker Desktop `4.101.0` / Engine `29.10.1`) and locked Python development tools (`ruff==0.17.6`, `mypy==2.4.1`, `pytest==9.2.0`, `bandit==1.9.4`, `pip-audit==2.10.1`, plus transitive `pip==26.3`; `37` transitive / `42` third-party packages) are verified; runtime `dependencies` remain empty (`[]`). Accepted `ORTHO-P1.2.2` review exceptions: `mypy tests` exited `0` (`mypy backend tests` exited `2` due to empty `backend/`), and unfiltered `bandit -r backend tests` exited `1` with `11` test-only Low `B101` findings. Python `3.12.10` and system-level `pip 25.0.1` remain separate maintenance risks prior to public deployment; Windows PowerShell convention requires `npm.cmd`/`npx.cmd` and direct `.venv\Scripts\python.exe` / `.tools\uv-venv\Scripts\uv.exe` paths; sandbox-restricted operations require scoped approval; and Node.js frontend dependency compatibility remains unverified until `ORTHO-P1.2.4`. Architecture approval (`ADR-001`–`ADR-009`) does not authorize paid cloud provisioning, GPU deployment, model downloads, actual local AI inference, or implementation of future phases.

- **Frontend:** React, TypeScript, Tailwind CSS, Three.js, Cornerstone3D
- **Backend:** Python 3.12 baseline, FastAPI, Pydantic, SQLAlchemy, Alembic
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
├── backend/                    # Planned FastAPI service (placeholder)
├── data_engineering/
│   ├── azure_data_factory/     # Planned ADF pipeline definitions (placeholder)
│   ├── data_quality/           # Planned data validation checks (placeholder)
│   ├── databricks/             # Planned PySpark Medallion notebooks/jobs (placeholder)
│   ├── fabric/                 # Planned time-boxed Fabric integration (placeholder)
│   └── snowflake/              # Planned time-boxed Snowflake integration (placeholder)
├── docs/                       # Canonical project governance, specs, and logs
├── frontend/                   # Planned React/TypeScript/Three.js UI (placeholder)
├── infrastructure/             # Planned IaC and container configs (placeholder)
├── scripts/                    # Planned local developer helper scripts (placeholder)
├── tests/
│   ├── .gitkeep                # Placeholder preserved
│   └── unit/
│       └── test_python_foundation.py  # Phase 1.2.2 Python foundation tests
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
9. [docs/LEARNING_LOG.md](file:///C:/Projects/OrthoOS/docs/LEARNING_LOG.md) — Product owner's daily engineering learning guide and personal notes template.

---

## Safety, Privacy & Compliance Notice

- **No Real Patient Data:** Real Protected Health Information (PHI) or Personally Identifiable Information (PII) must never be uploaded, processed, sent to external AI providers, or committed to this repository.
- **No Unlicensed Datasets or Local Model Weights:** Proprietary literature, restricted imaging datasets, and model weight binaries must never be downloaded locally or committed to GitHub.
- **No Hardcoded Secrets:** Copy `.env.example` to a local `.env` file when implementation begins; never commit `.env` or credential files.
- **Approval-Gated Workflow:** Architecture approval does not authorize cloud spending, GPU provisioning, model downloads, or future-phase implementation. All phase transitions and cloud spending require explicit product-owner authorization in [docs/PROGRESS.md](file:///C:/Projects/OrthoOS/docs/PROGRESS.md).

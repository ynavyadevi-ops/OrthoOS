# OrthoOS — Architecture Decision Records (`DECISIONS.md`)

This document tracks key architectural and governance decisions for OrthoOS.

> **Governance Rule:** Decisions not explicitly authorized by the product owner must remain `PROPOSED`. Existing ADR IDs (`ADR-001` through `ADR-007`) are preserved without renumbering.
> **Authorization Boundary (`ORTHO-P1.1.4`):** Product-owner approval of `ADR-003` through `ADR-009` approves the **target architecture baseline only**. It does **not** authorize paid cloud provisioning, GPU deployment, model downloads, or implementation of future phases—each of which requires separate explicit product-owner authorization.

---

## Decision Summary Index

| ID | Title | Date | Approved Date | Status | Category |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ADR-001** | Research-Only Non-Clinical Medical Scope | 2026-12-07 | 2026-12-07 | `APPROVED` (Mandated by Project Brief) | Governance & Safety |
| **ADR-002** | Synthetic & Permitted De-Identified Data Strategy | 2026-12-07 | 2026-12-07 | `APPROVED` (Mandated by Project Brief) | Data Governance |
| **ADR-003** | Modular Monolith Core Architecture | 2026-12-07 | 2026-12-07 | `APPROVED` | System Architecture |
| **ADR-004** | Local Application Development with Cloud-Only AI Inference | 2026-12-07 | 2026-12-07 | `APPROVED` | Environments & AI Hosting |
| **ADR-005** | Primary Data Engineering Path (ADF, Single ADLS Gen2 & Databricks Medallion) | 2026-12-07 | 2026-12-07 | `APPROVED` | Data Engineering |
| **ADR-006** | PostgreSQL with `pgvector` for Relational & Vector Storage | 2026-12-07 | 2026-12-07 | `APPROVED` | AI & Persistence |
| **ADR-007** | Provider-Agnostic Remote AI Integration & Controlled LangGraph Agents | 2026-12-07 | 2026-12-07 | `APPROVED` | AI Engineering |
| **ADR-008** | Snowflake & Microsoft Fabric as Optional Runtime / Required Learning Integrations | 2026-12-07 | 2026-12-07 | `APPROVED` | Data Engineering & Learning |
| **ADR-009** | Azure-First Cloud Infrastructure & Cloud AI Serving Options | 2026-12-07 | 2026-12-07 | `APPROVED` | Cloud & MLOps |

---

## ADR-001: Research-Only Non-Clinical Medical Scope

- **Date:** 2026-12-07 (Clarified `ORTHO-P1.1.5-A`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED` (Explicitly mandated in Phase 1.1.3 project charter)
- **Rationale:** Building a clinically validated Software as a Medical Device (SaMD) requires regulatory clearance, clinical trials, HIPAA/GDPR clinical-grade controls, and liability frameworks incompatible with a 30-day educational MVP. Maintaining a strict research-only scope **reduces regulatory exposure**, though it **does not automatically eliminate regulatory obligations** (such as applicable data-protection laws, accurate non-clinical representation rules, and institutional/ethical rules if clinical claims or real patient workflows were ever introduced).
- **Alternatives Considered:**
  - *Clinical decision-support MVP:* Rejected due to regulatory, patient-safety, and legal risks.
- **Consequences:**
  - All UI screens, API responses, 3D models, and experimental medical AI outputs must carry explicit non-diagnostic educational disclaimers and human-review requirements so the prototype is never misrepresented as a medical device.
  - Autonomous diagnostic or treatment decisions, EHR/PACS integrations, and clinical claims are permanently excluded from MVP scope.
- **Approval Requirements:** Any relaxation of this boundary requires formal product-owner sign-off and complete regulatory/security re-architecture (out of scope for the 30-day sprint).

---

## ADR-002: Synthetic & Permitted De-Identified Data Strategy

- **Date:** 2026-12-07 (Clarified `ORTHO-P1.1.5-A`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED` (Explicitly mandated in Phase 1.1.3 project charter)
- **Rationale:** Handling real Protected Health Information (PHI) introduces severe privacy and legal risks. Using synthetic studies and openly licensed, properly de-identified educational datasets enables realistic engineering learning while minimizing privacy exposure. Importantly, **de-identification reduces privacy risks but does not eliminate them entirely** (residual re-identification risk can persist through rare metadata combinations, private DICOM tags, or burned-in pixel text), so synthetic data remains the preferred default and layered technical safeguards are mandatory.
- **Alternatives Considered:**
  - *Using anonymized hospital exports directly:* Rejected due to re-identification risk, burned-in pixel PHI, and lack of institutional IRB/data-use agreements.
- **Consequences:**
  - Only synthetic fixtures and verified open-access/de-identified datasets (with documented licenses) may be used locally or transmitted to external cloud model endpoints.
  - Upload pipelines must enforce layered technical sanitization (stripping DICOM tags, validating headers, blocking raw imaging commits in `.gitignore`, and treating de-identification as risk reduction rather than absolute immunity).
- **Approval Requirements:** Any new external dataset must pass `docs/DATA_GOVERNANCE.md` license and PHI checks and receive product-owner approval before ingestion.

---

## ADR-003: Modular Monolith Core Architecture

- **Date:** 2026-12-07 (Refined `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved the modular monolith core during `ORTHO-P1.1.4` following the ChatGPT orchestration review because it balances clean internal boundaries with fast 30-day solo execution.
- **Technical Rationale:** Splitting the core app into many microservices creates deployment, networking, and debugging overhead. A single FastAPI backend organized into clear internal modules (`auth`, `orthoplan`, `orthoevidence`, `orthoanalytics`) paired with a single React/TypeScript frontend keeps development fast while preserving typed Pydantic interfaces. Docker may be introduced during the next approved implementation phase (Phase 1.2+).
- **Alternatives Considered:**
  - *Microservices per module:* Rejected as over-engineered for a 30-day MVP.
  - *Unstructured monolithic scripts:* Rejected because tight coupling makes testing and learning architectural boundaries harder.
- **Consequences:**
  - Faster local debugging, clean containerized local workflow (when Docker is introduced in Phase 1.2+), and straightforward deployment to Azure Container Apps.
  - Future extraction of an AI or imaging orchestration module remains straightforward through typed Pydantic contracts.
- **Provisioning & Scope Boundary:** Approving this ADR does not authorize implementation of Phase 1.2 or container software installation during `ORTHO-P1.1.4`.

---

## ADR-004: Local Application Development with Cloud-Only AI Inference

- **Date:** 2026-12-07 (Refined `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved separating local application engineering from cloud-only AI inference during `ORTHO-P1.1.4` because the local laptop cannot host AI models and local mocks must remain strictly test-only.
- **Technical Rationale:** Web UI, FastAPI backend, PostgreSQL/`pgvector`, and automated tests run locally on Windows 11 (with Docker permitted in Phase 1.2+), while **all actual AI inference—including medical models, general LLMs, and embedding models—must occur exclusively through remote cloud endpoints**. Local deterministic mocks are permitted **exclusively for automated testing** and must never be represented as real inference.
- **Alternatives Considered:**
  - *Local CPU/GPU model hosting on laptop:* Rejected due to workstation VRAM/compute constraints and local model-weight footprint.
  - *Full cloud-only IDE and app hosting from Day 1:* Rejected because developing the web/DB core locally is faster and avoids premature Azure spending.
- **Consequences:**
  - Zero local model weight downloads and zero local CPU/GPU model inference across medical, general LLM, and embedding workloads.
  - Automated CI/local tests use clearly labeled deterministic mocked API responses (`is_mock_response=true`) at \$0 cost; real cloud inference runs only against authenticated remote HTTPS endpoints with explicit spending authorization.
- **Provisioning & Scope Boundary:** Architecture approval does not authorize paid cloud provisioning, GPU deployment, or model downloads.

---

## ADR-005: Primary Data Engineering Path (ADF, Single ADLS Gen2 & Databricks Medallion)

- **Date:** 2026-12-07 (Refined `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved consolidating storage into one ADLS Gen2 account and standardizing on ADF + Azure Databricks Medallion during `ORTHO-P1.1.4` to avoid Azure storage duplication and keep the core app decoupled.
- **Technical Rationale:** Using a single ADLS Gen2 account with isolated containers (`imaging-sanitized`, `exports-raw`, `bronze`, `silver`, `gold`) eliminates redundant Azure storage infrastructure. Pairing ADLS Gen2 with Azure Data Factory (ADF) and Azure Databricks (Delta Lake Medallion) establishes the primary data pipeline (`OrthoOS metadata exports -> ADF -> ADLS Gen2 -> Azure Databricks -> Delta Lake Medallion -> curated Gold datasets`) asynchronously so the core app never relies on analytical platform uptime.
- **Alternatives Considered:**
  - *Separate Azure Blob Storage and ADLS Gen2 accounts:* Rejected as redundant storage infrastructure.
  - *Querying Databricks directly from FastAPI request handlers:* Rejected due to cluster cold-start latency, cost, and availability coupling.
- **Consequences:**
  - Core OrthoOS web app maintains 100% availability even when ADF and Databricks are paused or unconfigured.
  - Analytical metrics fed from Gold datasets are batch-refreshed rather than synchronous transactional queries.
- **Provisioning & Scope Boundary:** Explicit product-owner spending authorization, quota checks, and shutdown/deletion controls are required before provisioning ADF, ADLS Gen2, or Databricks resources.

---

## ADR-006: PostgreSQL with `pgvector` for Relational & Vector Storage

- **Date:** 2026-12-07 (Refined `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved `PostgreSQL + pgvector` during `ORTHO-P1.1.4` to keep relational state and literature embeddings in one cohesive, low-cost database engine.
- **Technical Rationale:** Storing relational study records, RBAC tables, citation metadata, and RAG embeddings (generated by remote cloud embedding endpoints or test-only mocks) in PostgreSQL/`pgvector` minimizes operational complexity, cost, and synchronization bugs compared to operating a separate vector database.
- **Alternatives Considered:**
  - *Managed standalone vector DB (e.g., Pinecone, Qdrant Cloud):* Rejected to avoid extra vendor accounts, network hops, and metadata join complexity during a 30-day build.
- **Consequences:**
  - Single backup, migration (Alembic), and Docker setup story (when Docker is introduced in Phase 1.2+) for both structured data and RAG retrieval.
  - Sufficient performance for educational/MVP literature corpus sizes; can be extracted later if corpus scales substantially.
- **Provisioning & Scope Boundary:** Database creation and migrations begin only in approved implementation phases (`Phase 1.2+`).

---

## ADR-007: Provider-Agnostic Remote AI Integration & Controlled LangGraph Agents

- **Date:** 2026-12-07 (Refined `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved provider-agnostic remote AI adapters and bounded `LangGraph` agents during `ORTHO-P1.1.4` to prevent vendor lock-in and enforce safety/human-review gates.
- **Technical Rationale:** Wrapping all remote AI calls—medical models (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`), general LLMs, and embedding models—behind a provider-agnostic interface (`LLM_*`, `EMBEDDING_*`, `MEDICAL_MODEL_*`) prevents lock-in across Approach A and Approach B serving stacks while permitting local deterministic mocks strictly for automated testing.
- **Alternatives Considered:**
  - *Hardcoding a single cloud vendor SDK inside FastAPI routes:* Rejected due to lock-in and difficulty swapping between managed endpoints and self-hosted `vLLM`/`SGLang` endpoints.
- **Consequences:**
  - Clean separation between FastAPI routes and remote inference transport, timeouts, retries, and version tagging (`MEDICAL_MODEL_VERSION`).
  - Enables offline `pytest` verification at \$0 API cost using test mocks (never represented as real inference) and enforces `LangGraph` step limits and mandatory human review.
- **Provisioning & Scope Boundary:** Explicit product-owner authorization and budget checks are required before activating live remote API keys or cloud endpoints.

---

## ADR-008: Snowflake & Microsoft Fabric as Optional Runtime / Required Learning Integrations

- **Date:** 2026-12-07 (Created `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved retaining Snowflake and Microsoft Fabric as optional runtime integrations that remain required time-boxed learning objectives (subject to account eligibility, budget, and technical feasibility) during `ORTHO-P1.1.4`.
- **Technical Rationale:** Making Snowflake and Microsoft Fabric optional for core app runtime keeps core MVP availability and local development simple, while preserving both platforms as required, time-boxed hands-on learning objectives consuming selected curated Gold datasets from the primary Databricks Medallion pipeline—contingent on account eligibility, budget constraints, and technical feasibility.
- **Alternatives Considered:**
  - *Completely deferring Snowflake and Fabric beyond the MVP:* Rejected because hands-on exposure to both platforms is a required learning goal.
  - *Making Snowflake/Fabric part of the core transactional or primary pipeline path:* Rejected due to cost, operational complexity, and 30-day schedule risk.
- **Consequences:**
  - Selected curated Gold datasets are exported/synced into Snowflake and Microsoft Fabric during dedicated, time-boxed learning steps when eligible and feasible.
  - Core application endpoints remain 100% functional if Snowflake or Fabric trials/capacities are paused, unavailable, or ineligible.
- **Provisioning & Scope Boundary:** Does not authorize creating paid Snowflake or Fabric accounts during `ORTHO-P1.1.4`.

---

## ADR-009: Azure-First Cloud Infrastructure & Cloud AI Serving Options

- **Date:** 2026-12-07 (Created `ORTHO-P1.1.3-R1`, Clarified `ORTHO-P1.1.4`)
- **Approved Date:** 2026-12-07
- **Status:** `APPROVED`
- **Approval Rationale:** Product owner approved the Azure-first cloud strategy and the dual evaluation framework (Approach A managed endpoints vs. Approach B `vLLM`/`SGLang` cloud GPUs) during `ORTHO-P1.1.4`, with strict clarifications on spending authorization and budget alerts.
- **Technical Rationale:** Standardizing on Microsoft Azure unifies container hosting (Azure Container Apps), storage (single ADLS Gen2 account), orchestration (ADF), lakehouse compute (Azure Databricks), secrets (Azure Key Vault), and cost monitoring under one governance boundary. Retaining Approach A (Azure ML, Microsoft Foundry, or Hugging Face Inference Endpoints) and Approach B (cloud GPU serving via `vLLM`, `SGLang`, or verified runtime) lets Day 15+ selection depend on actual model support (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`), licensing, VRAM sizing, quota, and cost benchmarks.
- **Alternatives Considered:**
  - *Multi-cloud core hosting across AWS + GCP + Azure:* Rejected due to IAM/billing fragmentation and unnecessary complexity.
  - *Committing prematurely to a single GPU serving stack before verifying model support and Azure GPU quotas:* Rejected to avoid blocked deployments or surprise GPU charges.
- **Consequences:**
  - **Azure budget alerts are advisory cost notifications only—not hard spending caps.**
  - **All cloud spending requires explicit product-owner authorization**, backed by documented GPU quota verification, cost-monitoring telemetry, and scripted resource shutdown and deletion controls.
- **Provisioning & Scope Boundary:** Approval of `ADR-009` approves the architectural framework only; it does **not** authorize paid cloud provisioning, GPU deployment, model downloads, or implementation of future phases.

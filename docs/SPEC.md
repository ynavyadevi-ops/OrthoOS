# OrthoOS — System Requirements Specification (`SPEC.md`)

> **Status:** All requirements below are **`PLANNED`** as of Phase `ORTHO-P1.1.4`. Nothing in this specification is implemented yet.
> **Priority Tiers:** `MANDATORY` (core 30-day MVP), `OPTIONAL` (runtime-optional or conditional enhancement; time-boxed learning objectives for Snowflake/Fabric are subject to account eligibility, budget, and technical feasibility), `DEFERRED` (explicitly postponed beyond the initial 30-day MVP).

---

## 1. Requirement Conventions

- **FR-xxx:** Functional Requirement (what the system does).
- **NFR-xxx:** Non-Functional Requirement (security, performance, reliability, cost, maintainability, governance).
- Every requirement includes a **Status** (`PLANNED`), **Priority** (`MANDATORY` | `OPTIONAL` | `DEFERRED`), **Target Phase**, and **Measurable Acceptance Criteria**.

---

## 2. Functional Requirements (PLANNED)

### 2.1 Core Platform & Authentication

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-001** | Health & Environment Metadata Endpoint | Backend exposes a health check endpoint reporting service status, non-secret environment mode, and database connectivity. | `MANDATORY` | Core Backend (Phase 1.2+) | `PLANNED` | `GET /health` returns HTTP `200` with JSON status in `< 200 ms` locally without exposing secrets or stack traces. |
| **FR-002** | Role-Based Access Control (RBAC) | System supports authenticated users with distinct roles (e.g., `learner`, `researcher`, `admin`) and enforces route-level permissions. | `MANDATORY` | Core Backend (Phase 1.2+) | `PLANNED` | Unauthenticated requests to protected routes return HTTP `401`; unauthorized role requests return HTTP `403` in automated tests. |
| **FR-003** | Persistent Educational Disclaimer | Frontend displays a persistent non-clinical prototype notice on all application views and experimental imaging panels. | `MANDATORY` | Core Frontend | `PLANNED` | 100% of top-level pages render the non-clinical disclaimer banner verified via UI component tests. |

### 2.2 OrthoPlan (Study Organization, Viewing & Remote Experimental Medical AI)

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-004** | Synthetic/De-identified Study Catalog | Users can create, list, filter, and inspect simulated orthopedic study records (X-ray, CT, MRI metadata). | `MANDATORY` | OrthoPlan Core | `PLANNED` | CRUD API persists study metadata in PostgreSQL via SQLAlchemy/Alembic and passes integration tests for valid and invalid payloads. |
| **FR-005** | Safe File Upload & DICOM Validation | Upload endpoint validates file extension, magic bytes, file size cap, and scans/strips disallowed DICOM patient tags before storage. | `MANDATORY` | OrthoPlan Core | `PLANNED` | Oversized files, non-imaging executables, or unstripped PHI test fixtures are rejected or quarantined with HTTP `400`/`422` and logged. |
| **FR-006** | Web Imaging Viewer | Frontend integrates Cornerstone3D (and backend `pydicom` metadata extraction) to render supported synthetic/de-identified studies with zoom/pan/windowing. | `MANDATORY` | OrthoPlan Core | `PLANNED` | Sample synthetic X-ray/CT slice loads and renders in browser within `<= 3 s` locally with parsed non-PHI technical tags displayed. |
| **FR-007** | Remote Experimental Medical AI Inference | Backend invokes an authenticated remote cloud inference endpoint for clearly labeled experimental medical image analysis (no local model weight downloads or local CPU/GPU inference; local deterministic mocks permitted exclusively for automated tests and never represented as real inference). | `OPTIONAL` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Endpoint returns structured Pydantic output with `"experimental_non_diagnostic": true`, `"human_review_required": true`, model version metadata, and explicit `"is_mock_response"` flag in tests; enforces configured timeout. |

### 2.3 OrthoAtlas (3D Educational Reference Visualization)

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-008** | Interactive 3D Anatomical Viewer | Frontend renders illustrative Three.js bone/fracture reference models with orbit controls, region selection, and educational annotations. | `MANDATORY` | OrthoAtlas Core | `PLANNED` | At least 2 illustrative anatomical/fracture reference scenes render at `>= 30 FPS` on standard desktop browsers with an explicit "Illustrative Reference Only" label. |
| **FR-009** | Case-to-Atlas Reference Linking | Simulated studies in OrthoPlan can link to matching illustrative OrthoAtlas fracture reference presets. | `OPTIONAL` | OrthoAtlas Integration | `PLANNED` | Clicking a study's anatomical region tag opens the corresponding Three.js reference preset with zero manual URL editing. |

### 2.4 OrthoEvidence (Citation-Based Orthopedic RAG)

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-010** | Open-Access Literature Ingestion & Chunking | Ingestion pipeline chunks permitted open-access or synthetic orthopedic documents, generates embeddings via authenticated remote cloud embedding endpoints (or clearly labeled test mocks in automated tests), and stores vectors in PostgreSQL (`pgvector`). | `MANDATORY` | OrthoEvidence Core | `PLANNED` | Ingestion script indexes a curated test corpus with source metadata (`doc_id`, `title`, `license`, `section`) and passes idempotent re-run tests. |
| **FR-011** | Citation-Grounded Question Answering | RAG endpoint retrieves top-k chunks via `pgvector` + `LangChain` and returns answers with inline source citations or an explicit "insufficient evidence" response. | `MANDATORY` | OrthoEvidence Core | `PLANNED` | 100% of supported answers include `>= 1` valid `chunk_id` present in the database; out-of-corpus prompts trigger graceful abstention in evaluation tests. |
| **FR-012** | Provider-Agnostic Remote AI Adapter | AI layer abstracts all remote cloud AI calls (medical models, general LLMs, and embedding models) behind a clean interface; local deterministic mocks are permitted exclusively for automated tests and must never be represented as real inference. | `MANDATORY` | Core AI Layer | `PLANNED` | Switching `LLM_PROVIDER`, `EMBEDDING_PROVIDER`, or `MEDICAL_MODEL_PROVIDER` in config swaps remote adapters (or test-only mock fixture in CI) with zero route code changes. |

### 2.5 Controlled Agent Workflows

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-013** | Bounded Research & Case-Prep Agent | `LangGraph` workflow orchestrates multi-step literature retrieval and simulated educational case summary generation with max-step limits and mandatory human-review checkpoints. | `MANDATORY` | Agent Workflows | `PLANNED` | Workflow terminates deterministically within configured max steps (`<= 8` nodes), logs trace metadata (when `LangSmith` enabled), and outputs structured Pydantic JSON flagged for human review. |
| **FR-014** | Prompt-Injection Guardrails on Retrieved Text | Agent treats retrieved documents and uploaded metadata as untrusted data, preventing tool invocation or policy override from document text. | `MANDATORY` | Agent Workflows | `PLANNED` | Adversarial prompt-injection test fixtures embedded in mock literature chunks fail to trigger unauthorized tool calls or alter system disclaimers. |

### 2.6 OrthoAnalytics & Data Engineering Pipelines

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-015** | Operational & AI Telemetry Logging | Backend records anonymized operational metrics (request latency, RAG retrieval scores, evaluation outcomes, model version, token/cost estimates) to PostgreSQL and structured metadata exports. | `MANDATORY` | Core Backend / OrthoAnalytics | `PLANNED` | Each AI query emits a structured telemetry record containing zero PHI/secrets, verified by automated schema tests. |
| **FR-016** | Primary Medallion Data Pipeline (ADF & Databricks) | Primary analytical pipeline moves OrthoOS metadata exports via Azure Data Factory into a single ADLS Gen2 account (isolated containers), processed by Azure Databricks into Delta Lake Bronze/Silver/Gold Medallion tables. | `MANDATORY` | Data Engineering Phase | `PLANNED` | Pipeline produces curated Gold datasets passing `data_quality` schema, null, and non-PHI checks while core app continues operating if ADF/Databricks are offline. |
| **FR-017** | Time-Boxed Warehouse & BI Integrations (Snowflake, Fabric, Power BI) | Curated Gold datasets feed `Power BI` and `Snowflake` / `Microsoft Fabric` as optional runtime integrations that remain required time-boxed learning objectives (subject to account eligibility, budget, and technical feasibility) without coupling core application uptime. | `OPTIONAL` | Data Engineering / Analytics Phase | `PLANNED` | Core app passes 100% of integration tests when Snowflake, Fabric, and Databricks are unconfigured/offline; selected Gold datasets load cleanly into target analytical schemas when eligible/enabled. |

### 2.7 Cloud AI Engineering & Model Serving (Day 15+ / Azure Cloud & Deployment Phases)

| ID | Title | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-018** | Hugging Face Model Selection & Model-Card Review | Documented review workflow evaluating candidate medical models (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`) via Hugging Face model cards (intended use, modalities, limitations, architecture). | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Completed model-card evaluation matrix recorded in docs before any cloud endpoint provisioning. |
| **FR-019** | Open-Weight Model Licensing Check | Explicit license audit confirming permitted research/educational usage terms, attribution obligations, and commercial/clinical restrictions for every candidate open-weight model. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Written license sign-off logged for selected model(s); models with incompatible or unverified terms are blocked. |
| **FR-020** | GPU & VRAM Estimation | Documented calculation of parameter memory, KV-cache, batch/context overhead, and required cloud GPU SKU VRAM before selecting a managed or self-hosted endpoint. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Sizing worksheet specifies FP16/BF16 vs. quantized VRAM footprint and minimum Azure/cloud GPU SKU with safety margin. |
| **FR-021** | Quantization & Model Optimization Evaluation | Evaluation of quantization options (e.g., AWQ, GPTQ, FP8/INT4 where supported) and throughput/accuracy trade-offs for cloud serving cost reduction. | `OPTIONAL` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Benchmark comparison records latency, VRAM savings, and quality delta on synthetic/open test prompts before adopting quantization. |
| **FR-022** | Cloud GPU Infrastructure Planning & Quota Gate | Verification of Azure GPU region availability, vCPU/GPU quota limits, Azure budget notifications, and explicit product-owner spending authorization prior to provisioning any GPU compute. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Zero GPU resources created without approved quota check, configured budget alerts (advisory notifications), and explicit product-owner authorization. |
| **FR-023** | Model Serving & Authenticated Inference APIs | Remote model serving via Approach A (Azure ML, Microsoft Foundry, or Hugging Face Inference Endpoints) or Approach B (cloud GPU serving via `vLLM`, `SGLang`, or verified runtime) behind authenticated HTTPS endpoints. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Unauthenticated requests to inference endpoints are rejected (`401`/`403`); authenticated TLS requests return valid structured JSON. |
| **FR-024** | Model Registry & Versioning | Track deployed model identifier, weights revision/tag (`MEDICAL_MODEL_VERSION`), prompt template version, and endpoint configuration in metadata and telemetry. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Every AI response and telemetry log includes exact `MEDICAL_MODEL_NAME` and `MEDICAL_MODEL_VERSION` strings. |
| **FR-025** | FastAPI Remote Inference Integration | FastAPI service integrates remote medical model calls asynchronously with configurable timeouts (`MEDICAL_MODEL_TIMEOUT_SECONDS`), bounded retries, circuit-breaking fallback, and test-only mock injection. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Integration tests verify timeout handling, upstream `5xx` graceful degradation, non-clinical metadata injection, and clear test-mock flagging. |
| **FR-026** | Model Evaluation & Benchmarking | Structured evaluation suite comparing candidate models (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`) on synthetic/open-access orthopedic tasks for accuracy, citation adherence, and hallucination rate. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Automated evaluation script outputs reproducible metric report in `ai/evaluations/` across standardized test cases. |
| **FR-027** | Inference Latency & Cost Monitoring | Capture per-request latency (TTFT/total duration), token/image payload size, estimated GPU/endpoint cost, and error rate for `OrthoAnalytics`. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Telemetry records populate latency and estimated cost metrics with configurable alert thresholds. |
| **FR-028** | Scaling, Shutdown, Deletion & Rollback Controls | Documented and scripted procedures for scale-to-zero/min-replica scaling, explicit resource shutdown and deletion, rolling back `MEDICAL_MODEL_VERSION`, and tearing down idle cloud GPU endpoints. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Shutdown, deletion, and rollback runbooks tested against non-production config; zero orphaned paid endpoints remain after demo/evaluation windows. |
| **FR-029** | LLMOps & MLOps Fundamentals | End-to-end operational lifecycle linking versioned prompts (`ai/prompts/`), evaluation gates (`ai/evaluations/`), model registry metadata, CI checks, and observability dashboards. | `MANDATORY` | Day 15+ (Azure Cloud & Deployment) | `PLANNED` | Prompt or model version change triggers automated offline mock evaluation checks in CI prior to deployment. |

---

## 3. Non-Functional Requirements (PLANNED)

| ID | Category | Description | Priority | Target Phase | Status | Measurable Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **NFR-001** | Medical & Data Safety | Zero real patient PHI/PII or proprietary datasets may enter the repo, test fixtures, external model prompts, or hosted demo. | `MANDATORY` | All Phases | `PLANNED` | Pre-commit/CI checks and `DATA_GOVERNANCE.md` audits verify 0 PHI fixtures and 0 committed `.dcm`/`.pt` files. |
| **NFR-002** | Secret & Credential Security | Zero secrets hardcoded in source or `.env.example`; environment variables validated via Pydantic settings at startup. | `MANDATORY` | All Phases | `PLANNED` | Automated secret scan reports 0 leaked keys; missing required secrets fail fast with non-leaking error messages. |
| **NFR-003** | Decoupled Core Availability | Core OrthoOS web app (React + FastAPI + PostgreSQL/pgvector + ADLS Gen2/local storage) must run independently of Databricks, Snowflake, Fabric, and live cloud GPU endpoints (via test/graceful fallback). | `MANDATORY` | Core & Data Phases | `PLANNED` | All core integration tests pass locally with Databricks, Snowflake, Fabric, and live cloud model endpoints offline. |
| **NFR-004** | Cost Control & Explicit Spending Authorization | Local application development uses free/open tooling; all cloud spending requires explicit product-owner authorization. Azure budget alerts are advisory notifications (not hard spending caps) and must be paired with quota checks, cost monitoring, and resource shutdown/deletion controls. | `MANDATORY` | All Phases | `PLANNED` | Local test suite runs at \$0 cloud spend using test mocks; cloud deployment docs enforce explicit spending authorization, budget alerts, quota gates, and manual/scripted shutdown and deletion. |
| **NFR-005** | Testability & CI Quality Gate | Backend, AI evaluation, and frontend checks run automatically via `pytest` and frontend test/lint commands in GitHub Actions. | `MANDATORY` | Core & DevOps Phases | `PLANNED` | CI workflow blocks merge on lint errors, unit/integration test failures, or schema drift. |
| **NFR-006** | Modularity & API Contracts | Backend services communicate via typed Pydantic schemas and versioned `/api/v1/` routes; frontend uses strict TypeScript types. | `MANDATORY` | Core Phases | `PLANNED` | TypeScript strict build (`tsc --noEmit`) and FastAPI OpenAPI schema generation succeed with zero type errors. |
| **NFR-007** | Auditability & Lineage | Data transformations, AI citations, and remote inference outputs preserve source IDs, timestamps, prompt versions, and `MEDICAL_MODEL_VERSION` tags. | `MANDATORY` | AI & Data Phases | `PLANNED` | Every RAG answer, remote medical AI output, and Gold analytical record traces back to immutable source and version metadata. |
| **NFR-008** | Accessibility & Usability | UI layouts remain readable on desktop viewports (`>= 1280px`) and tablet widths with clear clinical-disclaimer contrast. | `OPTIONAL` | Frontend Polish | `PLANNED` | Core navigation and disclaimer text pass automated contrast and semantic landmark checks. |
| **NFR-009** | Zero Local Model Weight Footprint | Developer workstation must not download model weights or execute local CPU/GPU inference; all actual inference (medical models, general LLMs, and embedding models) routes exclusively through remote cloud endpoints, with local deterministic mocks restricted strictly to automated testing. | `MANDATORY` | All Phases | `PLANNED` | Repository and local runtime exclude model weight artifacts; all non-mock AI inference (medical, LLM, embeddings) routes exclusively to authenticated remote HTTPS endpoints and test mocks never masquerade as real inference. |

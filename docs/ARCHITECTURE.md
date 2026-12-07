# OrthoOS — System Architecture (`ARCHITECTURE.md`)

> **Status:** `PLANNED` Baseline Architecture (Phase `ORTHO-P1.1.4`).
> No application code, databases, pipelines, or cloud resources exist yet. Library versions are intentionally unpinned until their implementation phases. Architecture approval does **not** authorize paid cloud provisioning, GPU deployment, model downloads, or implementation of future phases.

---

## 1. Architectural Principles

1. **Modular Monolith First, Cloud-Ready Second:** Keep the core application (`frontend/` + `backend/` + `ai/`) cohesive and easy to run locally—Docker may be introduced during the next approved implementation phase (Phase 1.2+)—before deploying to Azure Container Apps.
2. **Local Application Development + Cloud-Only AI Inference:** Web UI, FastAPI backend, PostgreSQL/`pgvector`, and unit/integration tests run locally on Windows 11, while **all actual AI inference—including medical models, general LLMs, and embedding models—must occur exclusively through authenticated remote cloud endpoints**. **No model weights are downloaded locally and no local CPU/GPU model inference is performed.**
3. **Test-Only Deterministic Mock Boundaries:** Local deterministic mocked API responses are permitted **exclusively for automated testing** and must never be represented as real inference (`is_mock_response: true`).
4. **Azure-First Cloud & Single Storage Account:** Azure is the preferred cloud platform. A single proposed **ADLS Gen2** storage account with logically isolated containers (`imaging-sanitized`, `bronze`, `silver`, `gold`) serves both sanitized object storage and Medallion lakehouse layers without duplicating Azure storage accounts.
5. **Decoupled Analytical Platforms:** The core OrthoOS web application **must never require** Azure Databricks, Snowflake, or Microsoft Fabric to be continuously operational.
6. **Safety by Boundary:** Untrusted uploads, DICOM metadata, retrieved literature, and remote AI responses cross explicit validation, authentication, and human-review gates.

---

## 2. High-Level System Context

```mermaid
flowchart TD
    User["Product Owner / Researcher / Student (Browser)"] -->|"HTTPS"| FE["Frontend: React + TypeScript + Tailwind CSS"]
    FE -->|"3D Reference"| Atlas["OrthoAtlas: Three.js"]
    FE -->|"Imaging Viewer"| Viewer["OrthoPlan UI: Cornerstone3D"]
    FE -->|"REST JSON /api/v1"| BE["Backend API: Python 3.12 + FastAPI + Pydantic"]

    BE -->|"ORM & Migrations"| PG["PostgreSQL + pgvector (SQLAlchemy + Alembic)"]
    BE -->|"Sanitized Study Objects & Exports"| ADLS["Single ADLS Gen2 Account (Isolated Containers)"]
    BE -->|"RAG & Agent Orchestration"| AI["AI Layer: LangChain + LangGraph + Provider-Agnostic Client"]
    AI -->|"Vector Search"| PG
    AI -->|"Authenticated HTTPS (Cloud-Only)"| CloudLLM["Remote Cloud LLM & Embedding Endpoints"]
    AI -->|"Authenticated HTTPS (Cloud-Only)"| MedAI["Remote Medical AI Endpoint (Approach A or B)"]
    AI -.->|"Optional Tracing"| LS["LangSmith Observability"]

    ADLS -->|"Batch Orchestration (ADF)"| Lake["Azure Databricks: Delta Lake Medallion (Bronze/Silver/Gold)"]
    Lake -->|"Curated Gold Datasets"| BI["OrthoAnalytics: Power BI"]
    Lake -.->|"Optional Runtime / Required Learning"| SF["Snowflake (Time-Boxed Learning)"]
    Lake -.->|"Optional Runtime / Required Learning"| Fab["Microsoft Fabric (Time-Boxed Learning)"]
```

---

## 3. Cloud AI Hosting Architecture (Cloud-Only Inference)

Because the product owner's laptop cannot host AI models locally, OrthoOS uses **cloud-only AI hosting** for **all actual AI inference—medical models, general LLMs, and embedding models**—accessed by FastAPI over authenticated TLS endpoints. Local deterministic mocks are permitted exclusively for automated testing and must never be represented as real inference.

### Candidate Medical Models (For Future Day 15+ Evaluation)
- **Primary Candidates:** `MedGemma`, `LingSante`
- **Alternative Candidates:** `Lingshu`, `Hulu-Med`
- **Selection Gate:** Every candidate must pass Hugging Face model-card review, open-weight licensing checks, GPU/VRAM estimation, cost estimation, availability verification, and research evaluation benchmarks before provisioning.

### Two Proposed Remote Deployment Approaches

> **Provisioning Gate:** Neither Approach A nor Approach B is approved for paid resource provisioning in Phase `ORTHO-P1.1.4`. Architecture approval does not authorize cloud spending; both approaches require explicit product-owner spending authorization, quota checks, cost-monitoring setup, and shutdown/deletion controls in future Azure deployment phases.

```mermaid
flowchart LR
    BE["FastAPI Backend (Local Dev or Azure Container Apps)"] -->|"Provider-Agnostic Adapter + TLS + Auth Header"| Choice{"Deployment Approach (Planned)"}
    Choice -->|"Approach A: Managed Endpoint"| Managed["Azure ML / Microsoft Foundry / HF Inference Endpoints"]
    Choice -->|"Approach B: Self-Hosted Cloud GPU"| SelfHosted["Cloud GPU VM/Container + vLLM / SGLang"]
    BE -.->|"Automated Tests Only"| Mock["Deterministic Test Mock (Labeled is_mock_response=true)"]
```

| Attribute | Approach A: Managed Inference Endpoints | Approach B: Self-Hosted Cloud GPU Serving |
| :--- | :--- | :--- |
| **Target Platforms** | Azure Machine Learning Managed Endpoints, Microsoft Foundry, or Hugging Face Inference Endpoints (subject to actual model support) | Azure GPU VM / GPU-enabled container runtime running `vLLM`, `SGLang`, or another verified compatible runtime |
| **Pros** | Faster setup, managed TLS/auth, less GPU infrastructure ops, built-in scaling | Full control over model weights (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`), quantization, and `vLLM`/`SGLang` batching |
| **Risks / Trade-offs** | Dependent on catalog/hub model availability and managed SKU quotas | Requires manual VRAM sizing, container tuning, idle-shutdown automation, and GPU quota approval |
| **Cost & Cleanup Control** | Scale-to-zero (where supported), explicit shutdown/deletion procedures, quota verification, and Azure budget alerts (notifications, not hard spending caps) | Explicit shutdown/deletion scripts after study sessions, quota verification, cost monitoring, and Azure budget alerts; no always-on GPU nodes |

---

## 4. Planned Data Engineering Architecture

### Primary Data Engineering Path

$$\text{OrthoOS Metadata Exports} \longrightarrow \text{Azure Data Factory} \longrightarrow \text{ADLS Gen2} \longrightarrow \text{Azure Databricks} \longrightarrow \text{Delta Lake Medallion} \longrightarrow \text{Curated Gold Datasets}$$

1. **Single ADLS Gen2 Storage Account:** Uses isolated containers (`imaging-sanitized`, `exports-raw`, `bronze`, `silver`, `gold`) with least-privilege RBAC per stage.
2. **Azure Data Factory (ADF):** Orchestrates scheduled/triggered ingestion of anonymized study metadata and AI telemetry exports into ADLS Gen2.
3. **Azure Databricks + Delta Lake Medallion:**
   - **Bronze:** Raw immutable sanitized exports with ingestion timestamps and license metadata.
   - **Silver:** Deduplicated, schema-validated tables verified by `data_engineering/data_quality/`.
   - **Gold:** Curated analytical aggregates (AI evaluation scores, remote inference latency/cost metrics, study catalog summaries).
4. **Time-Boxed Analytical Integrations (Optional Runtime, Required Learning Objectives):**
   - **Power BI:** Connects to curated Gold datasets (or local PostgreSQL views) for `OrthoAnalytics` dashboards.
   - **Snowflake & Microsoft Fabric:** Optional at runtime for the core application, while serving as **required time-boxed hands-on learning objectives** consuming selected curated Gold datasets—**subject to account eligibility, budget, and technical feasibility**. Core web app uptime never depends on them.

```mermaid
flowchart LR
    Core["OrthoOS Core (PostgreSQL + FastAPI)"] -->|"Anonymized Metadata & Telemetry Exports"| ADF["Azure Data Factory"]
    ADF -->|"Raw Landing"| ADLS["Single ADLS Gen2 Account (Isolated Containers)"]
    ADLS -->|"PySpark Transform"| Bronze["Delta Bronze (Raw Immutable)"]
    Bronze -->|"Data Quality Checks"| Silver["Delta Silver (Cleaned & Validated)"]
    Silver -->|"Aggregation"| Gold["Delta Gold (Curated Datasets)"]
    Gold --> PBI["Power BI (OrthoAnalytics)"]
    Gold -.->|"Time-Boxed Gold Sync"| SF["Snowflake Integration"]
    Gold -.->|"Time-Boxed Gold Sync"| Fab["Microsoft Fabric Integration"]
```

---

## 5. Planned Component Breakdown

| Layer | Directory | Planned Technologies | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Presentation** | `frontend/` | React, TypeScript, Tailwind CSS, Three.js, Cornerstone3D | Interactive UI, persistent non-clinical disclaimer, OrthoAtlas 3D models, Cornerstone3D viewer, RAG citations UI, human-review indicators. |
| **Application API** | `backend/` | Python 3.12, FastAPI, Pydantic, SQLAlchemy, Alembic | Auth/RBAC, study catalog CRUD, upload validation/DICOM stripping, remote AI client orchestration, OpenAPI contracts, telemetry export. |
| **AI & Evaluation** | `ai/` | LangChain, LangGraph, LangSmith, Provider-agnostic remote AI adapters, `pgvector`, `pydicom` | Citation-based RAG (`ai/rag/`), bounded research agents (`ai/agents/`), versioned prompts (`ai/prompts/`), eval benchmarks (`ai/evaluations/`), DICOM metadata extraction & remote imaging client (`ai/imaging/`). |
| **Core Data & Storage** | `infrastructure/` / local Docker | PostgreSQL + `pgvector`, Single ADLS Gen2 Account (isolated containers) | Transactional state, RBAC, RAG vector embeddings, and sanitized study objects/exports. |
| **Data Engineering** | `data_engineering/` | Azure Data Factory, ADLS Gen2, Azure Databricks (PySpark, Delta Lake), Snowflake, Microsoft Fabric | Primary Medallion pipeline (`ADF -> ADLS Gen2 -> Databricks -> Gold`), quality assertions (`data_quality/`), and time-boxed Snowflake/Fabric Gold integrations. |
| **Analytics & BI** | `analytics/` | Power BI, analytical SQL/Gold views | Operational, AI evaluation, latency/cost, and data-quality reporting. |
| **DevOps & Hosting** | `.github/workflows/`, `infrastructure/` | Docker, GitHub Actions, Azure Container Apps | Reproducible local app containers, mocked CI test gates, and cost-conscious Azure deployment. |

---

## 6. Planned Data Flow & Trust Boundaries

### 6.1 Study Upload & Remote Experimental Imaging Flow

```mermaid
flowchart LR
    Upload["User Upload (Synthetic/De-identified Only)"] --> Gate1["API Validation: Size, MIME, Magic Bytes"]
    Gate1 --> Gate2["DICOM Sanitizer (pydicom): Strip PHI Tags & Verify"]
    Gate2 -->|"Approved Object"| Store["Local Dev Store / ADLS Gen2 (imaging-sanitized)"]
    Gate2 -->|"Technical Metadata"| DB["PostgreSQL Study Catalog"]
    Store -->|"Read-Only Fetch"| CS3D["Cornerstone3D Viewer"]
    Store -.->|"Optional Remote Inference (TLS + Auth)"| MedAI["Cloud Medical AI Endpoint"]
    MedAI -->|"Structured JSON + Model Version + Disclaimer"| Review["Mandatory Human Review UI"]
```

### 6.2 OrthoEvidence RAG & Controlled Agent Flow

```mermaid
flowchart LR
    Query["User Research Query"] --> Guard["Input Validation & Auth/RBAC"]
    Guard --> Graph["LangGraph Bounded Workflow"]
    Graph --> Retrieve["pgvector Similarity Search (Open/Synthetic Corpus)"]
    Retrieve --> Untrusted["Treat Retrieved Chunks as Untrusted Data"]
    Untrusted --> LLM["Provider-Agnostic Remote LLM Adapter"]
    LLM --> CiteCheck["Citation, Model-Version & Schema Verifier (Pydantic)"]
    CiteCheck -->|"Cited Answer or Abstention"| Response["UI Response + Trace Telemetry"]
```

---

## 7. Planned Application Environments

| Environment | Purpose | App & DB Hosting | AI Inference Mode | Cloud Cost Target |
| :--- | :--- | :--- | :--- | :--- |
| **`local`** | Day-to-day application development on Windows 11 (Docker may be introduced in Phase 1.2+) | Local PostgreSQL + `pgvector` (Docker when approved); local Azurite/filesystem | Authenticated remote cloud endpoints (medical, LLM, embeddings) when explicitly authorized, or test-only deterministic mocks | \$0 app infra (cloud spending requires explicit product-owner authorization) |
| **`test` / `ci`** | Automated `pytest` & frontend CI checks in GitHub Actions | Ephemeral container PostgreSQL + `pgvector` | Deterministic local mocked API responses exclusively for testing (`is_mock_response=true`, never represented as real inference) | \$0 |
| **`azure-demo`** | Hosted portfolio demonstration | Azure Container Apps, PostgreSQL + `pgvector`, single ADLS Gen2 account | Authenticated Azure/remote inference endpoints with hard timeouts, quota gates, cost monitoring, Azure budget alerts (advisory notifications, not hard caps), and shutdown/deletion controls | Minimal / scale-to-zero + explicit spending authorization |

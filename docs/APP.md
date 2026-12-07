# OrthoOS — Application & Product Definition (`APP.md`)

> **Status:** `PLANNED` (Phase `ORTHO-P1.1.5-A` — Documentation & Governance Only)
> **Medical Disclaimer:** OrthoOS is a research and educational prototype. It is **not** clinically validated, **not** cleared or approved by any regulatory body, and must **never** be presented or used as a diagnostic medical device.

---

## 1. Product Vision

**OrthoOS** is an educational and research-oriented orthopedic AI workspace designed over a 30-day engineering sprint (December 2–31, 2026). Its purpose is two-fold:

1. **Product Goal:** Provide a unified, interactive learning and research environment where users can organize synthetic or permitted de-identified orthopedic imaging studies, explore 3D anatomical and fracture reference models, query orthopedic literature with verifiable citations, and inspect operational and AI evaluation analytics.
2. **Engineering Goal:** Serve as a hands-on multidisciplinary capstone demonstrating full-stack web engineering, cloud-hosted AI/RAG engineering, remote medical AI inference integration, Medallion data engineering, Azure cloud hosting, security governance, and DevOps practices.

---

## 2. Target Users (Non-Clinical)

| User Persona | Role in OrthoOS | Primary Goals |
| :--- | :--- | :--- |
| **Product Owner / Engineering Learner** | Builder, learner, and system reviewer | Learn and demonstrate end-to-end software, cloud AI, data engineering, Azure cloud, and DevOps skills in 30 days. |
| **Medical & Orthopedic Students / Researchers** | Educational & research evaluators | Study fracture patterns via 3D reference models, organize de-identified teaching cases, and explore cited orthopedic literature. |
| **Technical & Architecture Reviewers** | Engineering assessors | Verify modular architecture, data governance, security posture, testability, and cost-conscious Azure design. |

> **Out-of-Scope User:** Practicing clinicians seeking real-time patient diagnosis, triage, or surgical decision support.

---

## 3. Core Problems Addressed

1. **Disconnected Learning Workflows:** Orthopedic students and researchers often switch between separate DICOM viewers, static anatomy textbooks, generic chatbots, and raw spreadsheets.
2. **Uncited AI Responses:** Standard LLM chat interfaces frequently hallucinate medical facts without linking answers to traceable, peer-reviewed or open-access literature chunks.
3. **Lack of End-to-End Engineering Observability:** Educational AI prototypes rarely track retrieval quality, remote inference latency, model version lineage, token/GPU cost, and data pipeline health in a structured analytical layer.
4. **Unsafe Prototype Habits:** Rapid AI prototypes ("vibe coding") often overlook DICOM PHI risks, secret management, RBAC, and decoupled architecture—OrthoOS addresses these from Day 1.
5. **Local Hardware Constraints:** Developer laptops cannot host large multimodal medical foundation models locally; OrthoOS pairs local-first web/API development with authenticated cloud-only AI inference.

---

## 4. Planned Initial Product Modules

All modules below are **PLANNED** and not yet implemented:

### 4.1 OrthoPlan (Study Organization, Viewing & Experimental Remote Medical AI)
- Organize synthetic or permitted de-identified X-ray, CT, and MRI studies by anatomical region and simulated case metadata.
- Provide supported imaging viewing via `pydicom` metadata parsing and `Cornerstone3D` web viewing.
- Integrate clearly labeled **experimental** medical AI analysis accessed exclusively via **authenticated remote cloud inference endpoints** (Azure preferred; candidate models for future evaluation include **MedGemma** and **LingSante**, with **Lingshu** and **Hulu-Med** as alternatives—never local model weight downloads or local CPU/GPU inference).
- All actual AI inference—including **medical models, general LLMs, and embedding models**—must occur through authenticated remote cloud endpoints.
- Local deterministic mocked API responses are permitted **exclusively for automated testing** and must never be represented as real inference.

### 4.2 OrthoAtlas (3D Educational Reference Visualization)
- Interactive `Three.js` 3D anatomical and fracture reference visualization.
- Allows learners to rotate, inspect, and highlight illustrative bone landmarks and common fracture classifications.
- Explicitly **illustrative anatomical references**, not patient-specific 3D reconstructions derived from uploaded scans.

### 4.3 OrthoEvidence (Citation-Based Orthopedic RAG)
- Evidence-grounded orthopedic literature retrieval using `LangChain`, `pgvector`, and a provider-agnostic remote LLM and embedding interface (all actual LLM and embedding inference runs on remote cloud endpoints).
- Every generated summary must cite retrieved source chunks (title, section, document ID) and refuse/flag unsupported claims when evidence is insufficient.

### 4.4 OrthoAnalytics (Operational & AI Performance Analytics)
- Tracks application usage metrics, simulated study counts, remote inference latency, citation coverage, evaluation scores, cost telemetry, and data pipeline quality metrics.
- Connects application metadata exports (`Azure Data Factory -> ADLS Gen2 -> Azure Databricks Delta Lake Medallion -> curated Gold datasets`) to `Power BI`, with `Snowflake` and `Microsoft Fabric` as optional runtime integrations that serve as required time-boxed learning objectives (subject to account eligibility, budget, and technical feasibility).

### 4.5 Controlled Agent Workflows
- Stateful, bounded agent workflows built with `LangGraph` and traced via `LangSmith` for:
  - Multi-step orthopedic literature research retrieval.
  - Simulated educational case preparation (combining synthetic study context, anatomical reference tags, and cited literature).
- Enforces mandatory human review, strict prompt-injection guardrails, and step/budget limits.

---

## 5. Intended Use & Safety Boundary

- **Intended Use & Regulatory Framing:**
  - Technical portfolio and multidisciplinary learning project.
  - Educational orthopedic anatomy, literature synthesis, and simulated case exploration using synthetic or permitted de-identified public/open-access data (noting that de-identification reduces privacy risks but does not eliminate them entirely).
  - Keeping OrthoOS strictly research-only reduces regulatory exposure, though it does not automatically eliminate all regulatory obligations—so accurate non-clinical disclaimers and exclusions must be strictly maintained.
- **Mandatory Disclaimers & Human Review in Future UI & APIs:**
  - Persistent banner indicating *"Research & Educational Prototype Only — Not for Clinical Use"*.
  - Experimental medical AI outputs must display model version metadata, confidence caveats, human-review requirements, and educational-only warnings.
  - OrthoOS never makes autonomous diagnostic or treatment decisions.

---

## 6. Excluded Functionality (Explicitly Out of Scope)

OrthoOS will **NOT** implement:

- Clinical diagnosis, treatment recommendations, drug dosing, or surgical planning.
- Autonomous diagnostic or treatment decisions without human review.
- Real patient intake, Electronic Health Record (EHR) integration, or hospital PACS integration.
- Processing of Protected Health Information (PHI) or unverified private patient DICOM files.
- Local model weight downloads or local laptop CPU/GPU model inference.
- Patient-specific 3D mesh reconstruction from CT/MRI volumes.
- FDA/CE/regulatory medical device compliance workflows (such as SaMD clinical trials).
- Continuous runtime dependency on Azure Databricks, Snowflake, or Microsoft Fabric for the core web application to function.

---

## 7. Success Criteria (30-Day MVP)

| Category | Success Criterion (Target by Day 30) |
| :--- | :--- |
| **Governance & Safety** | Zero real patient PHI, zero committed secrets, documented ADRs, and enforced `.gitignore` / upload validation rules. |
| **Core Web App** | Modular React/TypeScript frontend + FastAPI/PostgreSQL backend running locally via Docker and deployable to Azure Container Apps. |
| **Cloud AI Integration** | Provider-agnostic remote inference client supporting authenticated cloud endpoints (and clearly marked test mocks), plus documented candidate evaluation (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`) subject to licensing, hardware, cost, and approval gates. |
| **Module Completeness** | Working MVP demonstrations of OrthoPlan (synthetic/de-identified viewer), OrthoAtlas (3D reference), OrthoEvidence (cited RAG), OrthoAnalytics, and one controlled LangGraph workflow. |
| **Data Engineering** | Primary `ADF -> ADLS Gen2 -> Databricks Delta Lake Medallion -> Gold` pipeline plus `Snowflake` and `Microsoft Fabric` (optional at runtime, required time-boxed learning objectives subject to account eligibility, budget, and technical feasibility), with zero runtime coupling to the core web app. |
| **Cost Discipline** | Local application development and mocked CI tests run at \$0 cloud cost; all cloud spending requires explicit product-owner authorization, supported by Azure budget alerts (notifications, not hard spending caps), quota checks, and shutdown/deletion controls. |
| **Learning Outcome** | Product owner can explain every architectural boundary, cloud AI serving trade-off, Git workflow, CI/CD check, and security control recorded in `LEARNING_LOG.md`. |

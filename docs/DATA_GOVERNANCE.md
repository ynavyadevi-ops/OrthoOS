# OrthoOS — Data Governance & Medical Data Safety (`DATA_GOVERNANCE.md`)

> **Status:** Active Governance Policy (Effective Phase `ORTHO-P1.1.3`, Refined `ORTHO-P1.1.3-R1`, `ORTHO-P1.1.4` & `ORTHO-P1.1.5-A`).
> Applies to all code, datasets, test fixtures, notebooks, remote AI calls, pipelines, and hosted demonstrations.

---

## 1. Core Data Policy

OrthoOS processes **synthetic data and appropriately permitted, de-identified research data only**. All experimental medical AI features are **research-only** and require **mandatory human review**—OrthoOS must never make autonomous diagnostic or treatment decisions.

- **Regulatory Framing:** Maintaining a research-only scope **reduces regulatory exposure, but does not automatically eliminate regulatory obligations** (such as data-protection laws and truthful non-clinical representation rules).
- **Privacy Framing:** **De-identification reduces privacy risks, but does not eliminate them entirely** (residual re-identification risk may persist in rare metadata combinations, private tags, or pixel overlays). Therefore, synthetic data is preferred over human-derived datasets wherever possible, and layered technical controls remain mandatory.

### Mandatory Safety & Compliance Statements

- **DICOM metadata may contain patient identifiers.** Standard DICOM headers include dozens of tags (e.g., patient name, ID, birth date, institution, referring physician, study date, accession number, private vendor tags) that can identify real individuals.
- **Medical images may contain burned-in identifiers.** X-ray, CT, and MRI pixel arrays frequently contain text overlays baked directly into the image pixels (names, hospital IDs, dates, annotations).
- **De-identification cannot rely only on removing filenames.** Renaming `john_doe_knee.dcm` to `sample_01.dcm` does not remove DICOM header PHI or burned-in pixel text.
- **Generated 3D models are illustrative anatomical references, not patient-specific reconstructions.** `OrthoAtlas` Three.js visualizations are educational reference models only and must never be represented as patient-derived 3D anatomy.
- **Experimental imaging results cannot be used for clinical diagnosis or treatment.** Any remote medical AI output in `OrthoPlan` is strictly an educational/research software demonstration requiring human review.
- **No real patient data may be processed in the hosted demonstration.** Real Protected Health Information (PHI) or Personally Identifiable Information (PII) is prohibited across local development, tests, CI, remote model calls, data pipelines, and Azure hosting.
- **No proprietary or unlicensed literature or medical imaging datasets may be committed to GitHub.** All binary datasets, DICOM archives, model weights, and copyrighted textbooks/articles are excluded from version control.

---

## 2. Permitted Data Sources, Dataset & Model Licensing

Before any dataset, literature corpus, or medical AI model is used in future phases:

1. **Synthetic Data (Preferred for Testing & CI):** Programmatically generated study metadata, synthetic text notes, and non-human phantom/synthetic test images.
2. **Permitted Open-Access Research Datasets:** Only datasets with explicit permissive educational/research licenses (e.g., CC0, CC-BY, verified public teaching repositories with documented de-identification).
3. **Dataset License Tracking:** Every external dataset or literature source used in `OrthoEvidence` or `OrthoPlan` must record:
   - Source name and URL
   - License type (e.g., `CC-BY-4.0`, `CC0`, `Synthetic`)
   - Attribution text (when required by license)
   - Date retrieved and verification status
4. **Model Card & Open-Weight Licensing Gate:** Candidate medical AI models (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`) require an explicit Hugging Face model-card and license compliance check (confirming permitted research/educational terms and usage restrictions) before any remote endpoint deployment.

---

## 3. Asset Attribution & AI Output Traceability

- Open-access orthopedic papers, guidelines, and 3D anatomical reference assets used in `OrthoEvidence` or `OrthoAtlas` must preserve original author/publisher attribution and license notices in metadata.
- `OrthoEvidence` RAG answers must link directly to retrieved chunk citations (`doc_id`, `title`, `section`, `source_url`/reference).
- **AI Output Traceability:** Every generated RAG answer and remote medical AI response must log and surface:
  - `MEDICAL_MODEL_NAME` / `LLM_MODEL_NAME` and `MEDICAL_MODEL_VERSION`
  - Prompt template version and timestamp
  - Request/trace ID and whether the response is a test-only mock (`is_mock_response`)
  - Explicit human-review required and non-clinical disclaimer flags

---

## 4. Prohibited Patient Identifiers

The following categories of real-person identifiers (aligned with HIPAA Safe Harbor concepts) must **never** appear in OrthoOS repositories, databases, logs, ADLS Gen2 containers, or external model prompts:

- Patient names, initials, or relative names
- Medical record numbers (MRN), accession numbers, or national/social IDs
- Exact birth dates, admission/study dates tied to real individuals, or ages > 89 for real cases
- Phone numbers, email addresses, street addresses, or geographic subdivisions smaller than state
- Institution/clinic names linked to real patient encounters
- Device serial numbers, biometric identifiers, or full-face/identifying photographs
- Unscrubbed private DICOM tags (`0x0010,*` patient group and vendor private groups)

---

## 5. Data Lineage & Medallion Governance (Planned)

Primary pipeline flow:
`OrthoOS metadata exports -> Azure Data Factory -> ADLS Gen2 (single account, isolated containers) -> Azure Databricks -> Delta Lake Medallion -> curated Gold datasets`

1. **Bronze Layer (`bronze` container):** Immutable copy of sanitized synthetic/open-access metadata exports and anonymized AI telemetry tagged with `ingestion_timestamp`, `source_system`, and `dataset_license`.
2. **Silver Layer (`silver` container):** Cleaned, deduplicated Delta tables passing `data_engineering/data_quality/` schema, nullability, and non-PHI checks.
3. **Gold Layer (`gold` container):** Curated analytical datasets (AI evaluation KPIs, latency/cost metrics, study catalog summaries) feeding `Power BI` and time-boxed `Snowflake` / `Microsoft Fabric` integrations.
4. **RAG Lineage:** Every vector embedding in `pgvector` retains `document_id`, `chunk_index`, `source_hash`, and `embedding_model` metadata so stale or revoked sources can be purged cleanly.

---

## 6. Restrictions on External AI Services & Remote Endpoints

All actual AI inference in OrthoOS—including **medical models, general LLMs, and embedding models**—must occur through authenticated remote cloud endpoints (`Azure ML`, `Microsoft Foundry`, `Hugging Face Inference Endpoints`, or cloud GPU `vLLM`/`SGLang` endpoints). When OrthoOS invokes any external AI endpoint:

1. **Zero Identifiable Patient Information Sent:** Never transmit real PHI/PII, private user secrets, raw credentials, or non-public proprietary datasets to any external model provider or observability service (`LangSmith`).
2. **Encrypted & Authenticated Calls Only:** All remote inference traffic must use HTTPS/TLS and authenticated headers; never send sensitive tokens in URLs or plain logs.
3. **Minimum Necessary Context:** Transmit only sanitized synthetic/permitted research inputs and retrieved open-access chunks required for the task.
4. **Human Review & Non-Autonomy:** External model responses are strictly advisory educational/research artifacts requiring human review—never autonomous clinical or diagnostic actions.
5. **Automated Test Mock Isolation:** Local deterministic mocked API responses are permitted **exclusively for automated testing** (`is_mock_response=true`) and must **never** be represented as real inference.

# OrthoOS — Security Architecture & Controls (`SECURITY.md`)

> **Status:** `PLANNED` Security Governance Baseline (Phase `ORTHO-P1.1.5-A`).
> Security controls below define mandatory engineering standards for all upcoming implementation phases.
> **Governance Context:** Research-only scope reduces regulatory exposure without automatically eliminating regulatory obligations, and de-identification reduces privacy risks without eliminating them entirely—making layered technical controls mandatory.

---

## 1. Security Objectives

1. Protect credentials, cloud accounts, remote inference keys, and user sessions from unauthorized access or accidental Git exposure.
2. Prevent malicious file uploads, malformed DICOM payloads, and prompt-injection attacks.
3. Ensure zero identifiable patient information ever enters the repository or external AI model endpoints.
4. Enforce strict cost, GPU quota, and no-auto-spend controls across all cloud services.

---

## 2. Least Privilege

- **Application Identities:** Backend services will only receive permissions strictly required for their role (e.g., scoped access to the `imaging-sanitized` and `exports-raw` containers in the single ADLS Gen2 account, never subscription-wide `Owner`).
- **Database Roles:** Future application runtime DB users will have DML permissions (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) on application tables; schema migrations (`DDL`) will run through controlled Alembic steps.
- **Agent & Developer Access:** Coding agents must never modify global Git config, provision cloud IAM roles, or run unapproved privileged commands.

---

## 3. Secret Handling

- **Zero Secrets in Git:** API keys, database passwords, JWT signing keys, `MEDICAL_MODEL_API_KEY`, SAS tokens, and certificates must never appear in source code, tests, docs, or `.env.example`.
- **Local Development:** Developers copy `.env.example` to `.env` (excluded via `.gitignore`).
- **Startup Validation:** Planned FastAPI Pydantic settings will validate required environment variables at boot and redact secret fields in logs/debug output.
- **Hosted Azure Secrets:** Future Azure Container Apps deployments will retrieve secrets via Azure Key Vault / managed secret references rather than plaintext environment files in the repository.
- **Pre-Commit & CI Hygiene:** Planned CI pipelines will include automated secret-scanning checks before merge.

---

## 4. Remote Inference Authentication & Encrypted Transport

Because **all actual AI inference—including medical models, general LLMs, and embedding models—runs exclusively on remote cloud endpoints** (Approach A managed endpoints or Approach B self-hosted cloud GPUs):

1. **Encrypted Transport Only:** All calls from FastAPI to remote LLM, embedding, and medical AI endpoints (`MEDICAL_MODEL_ENDPOINT`, LLM/embedding endpoints) must use **HTTPS/TLS** (reject plaintext `http://` for non-test remote endpoints).
2. **Authenticated Access:** Every remote inference request must carry valid authentication credentials (Bearer API key, Azure Managed Identity token, or endpoint token) stored securely outside source control and never placed in URL query strings or logs.
3. **Timeouts & Bounded Retries:** Enforce `MEDICAL_MODEL_TIMEOUT_SECONDS` and strict payload size caps to prevent hung worker threads or unintended cost amplification.
4. **Test-Only Mock Isolation:** Local deterministic mocked API responses are permitted **exclusively for automated testing** and must never be represented as real inference (`is_mock_response: true`).

---

## 5. Upload Validation & Imaging Safety

Because medical imaging parsers and file upload endpoints are common attack vectors:

1. **Allowlisted File Types:** Only explicitly permitted formats (e.g., `.dcm`, `.png`, `.jpg` for synthetic/de-identified educational samples) will be accepted.
2. **Size & Rate Limits:** Enforce strict maximum upload byte limits and per-user upload rate limits.
3. **Magic-Byte & Parser Verification:** Verify file headers (magic bytes) rather than trusting filename extensions alone; parse DICOM safely via `pydicom` inside exception-handled boundaries.
4. **Sanitized Storage Keys:** Generate server-side UUID object keys for storage in the `imaging-sanitized` ADLS Gen2 container; never trust user-supplied filenames or paths (prevents path-traversal attacks).
5. **PHI Tag Stripping / Rejection:** Scan and strip identifying DICOM tags before storage and before any external model provider transmission, rejecting suspected un-de-identified inputs per [docs/DATA_GOVERNANCE.md](file:///C:/Projects/OrthoOS/docs/DATA_GOVERNANCE.md) (recognizing that de-identification reduces privacy risks without eliminating them entirely, so synthetic fixtures remain preferred).

---

## 6. Authentication & Role-Based Access Control (RBAC)

- **Authentication (Planned):** Password hashing using strong modern algorithms (e.g., Argon2 or bcrypt) or managed OIDC/JWT bearer tokens with short expiration lifetimes.
- **RBAC Roles (Planned):**
  - `learner`: Read OrthoAtlas 3D references, run OrthoEvidence RAG queries, view approved synthetic studies.
  - `researcher`: Upload validated synthetic/de-identified studies, run bounded case-prep agents, run experimental remote medical AI evaluations, inspect evaluation metrics.
  - `admin`: Manage user roles, corpus ingestion, model endpoint config, and system health diagnostics.
- **Deny by Default:** Protected endpoints must explicitly require authentication and role checks; missing auth must fail closed with HTTP `401`/`403`.

---

## 7. Prompt Injection & AI Output Safety

OrthoOS processes external literature chunks, user prompts, DICOM text metadata, and remote model responses—all of which are **untrusted input**:

- **Data vs. Instruction Separation:** System prompts must never concatenate raw document text or user input as trusted instructions. Retrieved chunks are wrapped as quoted context data.
- **Tool-Use Constraints:** `LangGraph` workflows will allowlist only specific read-only retrieval tools with strict argument schemas (Pydantic) and maximum iteration caps. No arbitrary shell, filesystem, or unrestricted HTTP tools may be exposed to runtime agents.
- **AI Output Traceability & Human Review:** Every RAG and remote medical AI response must record `MEDICAL_MODEL_NAME`, `MEDICAL_MODEL_VERSION`, prompt version, cited `chunk_id` values, and timestamp, and must surface explicit **human review required** indicators. OrthoOS must **never** execute autonomous diagnostic or treatment decisions.
- **No PHI to External Providers:** Enforce automated pre-flight payload checks so zero identifiable patient information is transmitted to external model providers or `LangSmith`.

---

## 8. Dependency, Model & Dataset Supply Chain

- **No Unverified Dependencies or Local Model Weights:** Do not install libraries or container tools during `ORTHO-P1.1.4` (Docker may be introduced only in the next approved implementation phase), and never download or commit model weights locally.
- **Model & Dataset Licensing Gate:** Prior to activating any candidate model (`MedGemma`, `LingSante`, `Lingshu`, `Hulu-Med`) or dataset, verify Hugging Face model-card terms, open-weight licensing, and dataset redistribution/research permissions.
- **Vulnerability Scanning:** Planned GitHub Actions workflows will check Python (`pip-audit` / Dependabot) and Node.js (`npm audit`) dependencies for known CVEs.
- **Minimal Base Images:** Future Dockerfiles will use slim/official base images and run containers as non-root users.

---

## 9. Auditability & Environment Isolation

- **Structured Security Events:** Log authentication failures, RBAC denials, rejected file uploads, corpus ingestion runs, and remote AI inference metadata (request ID, timestamp, user ID, model version, latency, outcome). Never log secrets, raw bearer tokens, or raw medical image payloads.
- **Environment Isolation:** `local`, `test`/`ci`, and `azure-demo` environments must use separate databases, storage containers, JWT secrets, and API keys. Automated tests must never target live cloud endpoints or production data stores.

---

## 10. Cloud Spending Authorization, GPU Quota, Cost Monitoring & Cleanup Controls (Azure — Planned)

To enforce strict cost governance and prevent unintended cloud charges:

- **Explicit Spending Authorization Required:** Architecture approval (`ADR-003`–`ADR-009`) does **not** authorize cloud spending. Every paid Azure resource, managed inference endpoint, or cloud GPU deployment requires separate, explicit product-owner authorization.
- **Budget Alerts Are Not Hard Spending Caps:** Azure Budget Alerts provide **advisory email/webhook cost notifications only**—they do **not** automatically stop billing or enforce a hard spending cap. Never rely on Azure Budget Alerts alone to halt charges.
- **GPU Quota & Pre-Deployment Checks:** Before activating Approach A or Approach B cloud AI endpoints on Day 15+, verify Azure region GPU/vCPU quotas, estimate VRAM and hourly/token spend, and configure provider-level rate/spend limits where available.
- **Cost-Monitoring Controls:** Log per-request remote inference latency, token/payload sizes, and estimated endpoint runtime cost in `OrthoAnalytics` telemetry so usage trends are visible immediately.
- **Resource Shutdown & Deletion Controls:** Configure idle scale-to-zero (where supported), schedule automatic VM/cluster shutdowns, and execute explicit resource **shutdown and deletion** runbooks (deleting idle endpoints, GPU VMs, and temporary resource groups) immediately after evaluation windows so zero orphaned paid resources remain.
- **Transport & Storage Controls:** Enforce HTTPS/TLS on Azure Container Apps, disable public anonymous access on the single ADLS Gen2 account, and require TLS on PostgreSQL.

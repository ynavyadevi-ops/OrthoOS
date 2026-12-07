# OrthoOS — Product Owner Learning Log (`LEARNING_LOG.md`)

This log accompanies the 30-day OrthoOS build to connect real engineering deliverables with core software, AI, data, cloud, and DevOps concepts.

---

## Day 1 — Phase `ORTHO-P1.1.3`: Governance, Documentation & Context Engineering

- **Date:** 2026-12-07
- **Phase:** `ORTHO-P1.1.3`
- **Status:** Template ready for product-owner notes

---

### Topic 1: Software Development Life Cycle (SDLC)
- **What it means in plain English:** SDLC is the structured sequence of stages used to build reliable software: *Plan & Requirements -> Architecture & Design -> Implementation -> Testing & Verification -> Deployment -> Monitoring & Maintenance*.
- **How OrthoOS used it today:** Instead of jumping straight into coding, Phase 1.1.3 establishes requirements (`SPEC.md`), boundaries (`APP.md`), design (`ARCHITECTURE.md`), and safety rules (`SECURITY.md`, `DATA_GOVERNANCE.md`) first.
- **Reflection prompt:** Why is catching a medical-privacy or architecture mistake in `SPEC.md` cheaper than catching it after building 20 API routes?

**Personal Learning Notes:**
>

---

### Topic 2: Vibe Coding vs. Structured Engineering
- **What it means in plain English:** *Vibe coding* means asking an AI to quickly generate features from casual prompts without specs, tests, or architecture rules. It feels fast at first, but often produces tangled code, leaked secrets, or mismatched assumptions.
- **How OrthoOS balances speed and safety:** We still leverage AI speed, but anchor every agent inside written specs, clear module boundaries, and human review gates.
- **Reflection prompt:** What specific risk would pure vibe coding create in a healthcare-adjacent project like OrthoOS?

**Personal Learning Notes:**
>

---

### Topic 3: Agentic Engineering
- **What it means in plain English:** *Agentic engineering* treats AI assistants as autonomous junior/senior collaborators that read files, run terminal checks, edit code, and verify outputs—governed by explicit guardrails (`AGENTS.md`), approval gates (`PROGRESS.md`), and verification discipline.
- **How OrthoOS used it today:** `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` ensure any AI tool opening this repo follows the exact same safety, branch, and testing rules.
- **Reflection prompt:** Why should an AI agent stop at `PENDING_REVIEW` instead of committing and advancing to the next phase automatically?

**Personal Learning Notes:**
>

---

### Topic 4: Prompt Engineering
- **What it means in plain English:** *Prompt engineering* is crafting clear, unambiguous instructions for an LLM (role, constraints, inputs, output format, and refusal rules) so a single model call behaves predictably.
- **How OrthoOS will use it:** In `OrthoEvidence` (`ai/prompts/`), prompts will instruct the model to cite retrieved literature chunks and abstain when evidence is missing, rather than guessing.
- **Reflection prompt:** What is the difference between asking an AI "summarize this study" versus specifying required JSON fields, citation IDs, and an abstention rule?

**Personal Learning Notes:**
>

---

### Topic 5: Context Engineering
- **What it means in plain English:** *Context engineering* is designing the entire information environment an AI agent sees—repository docs, folder layout, ADRs, schemas, and rules—so the model has accurate, up-to-date context across sessions without overflowing its memory.
- **How OrthoOS used it today:** `README.md`, `AGENTS.md`, `APP.md`, `SPEC.md`, `ARCHITECTURE.md`, `DECISIONS.md`, and `PROGRESS.md` form a clean, modular context map.
- **Reflection prompt:** How does separating `SPEC.md` (what to build) from `PROGRESS.md` (what is done right now) help a brand-new agent session start safely?

**Personal Learning Notes:**
>

---

### Topic 6: Git & Branching Hygiene
- **What it means in plain English:** Git tracks every change to your files over time. Feature branches (like `feature/1.1-governance`) isolate work-in-progress from `main` so you can review changes before merging. `.gitignore` keeps secrets, caches, and huge datasets out of history.
- **How OrthoOS used it today:** All Phase 1.1.3 files were staged in the working tree on `feature/1.1-governance`, leaving `main` untouched and protecting `.env`, `.dcm`, and `.pt` patterns in `.gitignore`.
- **Reflection prompt:** Why is removing a secret *after* committing it to GitHub much harder than blocking it with `.gitignore` *before* committing?

**Personal Learning Notes:**
>

---

### Topic 7: Application Environments (`local`, `test/ci`, `azure-demo`)
- **What it means in plain English:** Software runs in separate environments so experiments or automated tests never break live demos or leak test data. `.env.example` documents *which* settings exist without revealing secret values; `.env` stores your private local values.
- **How OrthoOS used it today:** `.env.example` defines non-secret placeholders, and `ARCHITECTURE.md` isolates `local`, `test/ci`, and `azure-demo`.
- **Reflection prompt:** Why should automated CI tests use a deterministic mock LLM adapter and an ephemeral local database instead of calling live cloud services?

**Personal Learning Notes:**
>

---

### Topic 8: CI/CD (Continuous Integration & Continuous Deployment)
- **What it means in plain English:** **CI** automatically runs linters, type checks, security scans, and tests whenever code is pushed or opened in a pull request. **CD** safely deploys verified builds to hosting (like Azure Container Apps) once checks pass.
- **How OrthoOS prepares for it:** We created `.github/workflows/.gitkeep` and defined quality gates in `SPEC.md` (`NFR-005`), without configuring live pipelines yet.
- **Reflection prompt:** What checks should fail a GitHub Actions CI run automatically before code is allowed to merge into `main`?

**Personal Learning Notes:**
>

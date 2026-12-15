# OrthoOS — Clinical Precision Design System V1.0 (`DESIGN_SYSTEM.md`)

> **Scope & Design Target:** OrthoOS uses **Visual Direction A — Clinical Precision** designed toward **WCAG 2.2 AA** without claiming formal accessibility certification. OrthoOS is strictly a research and educational prototype and must never present clinical validation, diagnostic certainty, or invented confidence metrics.

---

## 1. Brand Identity & Logo Specification

- **Product Name:** OrthoOS
- **Subtitle:** Orthopedic research intelligence
- **Tagline:** Precision meets discovery.
- **Approved Mark:** `L1 — Articulation` (abstract bone/joint articulation silhouette)
- **Geometry Contract (Do Not Redesign):**
  - `viewBox="0 0 48 48"`, `fill="none"`, `stroke-width="2.8"`, `stroke-linecap="round"`, `stroke-linejoin="round"`
  - Highlight stroke: `#38BDF8` on dark navy (`#0F172A`)
  - Canonical SVG path:
    `M17 5 C7 5 4 13 11 19 L17 24 L11 29 C4 35 7 43 17 43 H31 C41 43 44 35 37 29 L31 24 L37 19 C44 13 41 5 31 5 Z M17 24 H31`
| **Artifacts:** Inline React mark + accessible wordmark in [Brand.tsx](file:///C:/Projects/OrthoOS/frontend/src/components/Brand.tsx) and standalone favicon at [orthoos.svg](file:///C:/Projects/OrthoOS/frontend/public/orthoos.svg) (`404` bytes, SHA-256 `99C7D43B91686C4BDF2CFC17D86F7BDC7FBB9946F6564F3E48598BE49CE1A260`).

---

## 2. Semantic Color Tokens (`Light` Default & `Dark`)

Implemented via CSS custom properties (`:root, [data-theme="light"]` and `[data-theme="dark"]`) and mapped into Tailwind CSS v4 `@theme inline` inside [index.css](file:///C:/Projects/OrthoOS/frontend/src/index.css). Components must reference semantic variables or theme utilities rather than duplicating hardcoded hex values.

### Core Surface, Text, Action, and Imaging Tokens

| Semantic Role | CSS Variable | Light | Dark |
| :--- | :--- | :--- | :--- |
| Canvas | `--bg-canvas` | `#F5F7FA` | `#0B1220` |
| Surface | `--bg-surface` | `#FFFFFF` | `#172033` |
| Subtle surface | `--bg-subtle` | `#F1F5F9` | `#1E293B` |
| Navigation | `--bg-navigation` | `#0F172A` | `#0F172A` |
| Active nav highlight (on navy) | `--nav-active` | `#38BDF8` (`8.33:1`) | `#38BDF8` (`8.33:1`) |
| Primary text | `--text-primary` | `#0F172A` | `#F1F5F9` |
| Secondary text | `--text-secondary` | `#475569` | `#A8B5C8` |
| Inverse text | `--text-inverse` | `#FFFFFF` | `#FFFFFF` |
| Subtle border | `--border-subtle` | `#CBD5E1` | `#334155` |
| Control border | `--border-control` | `#64748B` | `#94A3B8` |
| Primary action | `--action-primary` | `#0369A1` | `#38BDF8` |
| Action hover | `--action-hover` | `#075985` | `#7DD3FC` |
| Action pressed | `--action-pressed` | `#0C4A6E` | `#0EA5E9` |
| On-primary text | `--action-on-primary` | `#FFFFFF` | `#0F172A` |
| Selected background | `--selection-bg` | `#E0F2FE` | `#14334A` |
| Selected text | `--selection-text` | `#075985` | `#BAE6FD` |
| Focus ring | `--focus-ring` | `#0369A1` | `#38BDF8` |
| Disabled background | `--disabled-bg` | `#E2E8F0` | `#334155` |
| Disabled text | `--disabled-text` | `#64748B` | `#94A3B8` |
| Imaging canvas | `--imaging-canvas` | `#09090B` | `#09090B` |
| Imaging overlay | `--imaging-overlay` | `#D4D4D4` | `#D4D4D4` |

### Status Tokens (`Foreground / Background`, Text + Icon Always Paired)

| Status | Light (`FG / BG`) | Dark (`FG / BG`) |
| :--- | :--- | :--- |
| Success | `#166534` / `#DCFCE7` | `#86EFAC` / `#173521` |
| Warning | `#92400E` / `#FEF3C7` | `#FCD34D` / `#402A12` |
| Error | `#B91C1C` / `#FEE2E2` | `#FCA5A5` / `#441D22` |
| Information | `#1D4ED8` / `#DBEAFE` | `#93C5FD` / `#1C3152` |
| AI-generated | `#6D28D9` / `#EDE9FE` | `#C4B5FD` / `#312550` |
| Unavailable | `#475569` / `#F1F5F9` | `#CBD5E1` / `#293241` |

### Module Accent Tokens

| Module | CSS Variable | Light | Dark |
| :--- | :--- | :--- | :--- |
| OrthoPlan | `--accent-orthoplan` | `#0369A1` | `#38BDF8` |
| OrthoAtlas | `--accent-orthoatlas` | `#0F766E` | `#5EEAD4` |
| OrthoEvidence | `--accent-orthoevidence` | `#6D28D9` | `#C4B5FD` |
| OrthoAnalytics | `--accent-orthoanalytics` | `#4338CA` | `#A5B4FC` |

---

## 3. Typography, Local Font Provenance, and Scale

- **UI Font:** `Inter` (`v4.1` variable normal WOFF2, `font-weight: 100 900`, `font-display: swap`), fallback stack: `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Monospace Font:** `IBM Plex Mono` (`@ibm/plex-mono@2.5.0` Regular WOFF2, `font-weight: 400`, `font-display: swap`), fallback stack: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`.
- **Offline Runtime Policy:** Fonts are served locally from `/fonts/` ([frontend/public/fonts/](file:///C:/Projects/OrthoOS/frontend/public/fonts)); remote font CDNs are prohibited at browser runtime.

### Verified Upstream Assets & SHA-256 Hashes

| File Path | Upstream Source & Version | License | Size (Bytes) | File SHA-256 / Verification Note |
| :--- | :--- | :--- | :--- | :--- |
| [inter-variable.woff2](file:///C:/Projects/OrthoOS/frontend/public/fonts/inter-variable.woff2) | `rsms/inter` release `v4.1` (`Inter-4.1.zip` -> `web/InterVariable.woff2`; zip SHA-256 `9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e`) | SIL OFL 1.1 | `352,240` | `693B77D4F32EE9B8BFC995589B5FAD5E99ADF2832738661F5402F9978429A8E3` (`wOF2` verified; upstream v4.1 GitHub API published no asset digest, matched byte size `33,707,794`) |
| [Inter-LICENSE.txt](file:///C:/Projects/OrthoOS/frontend/public/fonts/Inter-LICENSE.txt) | `rsms/inter` release `v4.1` (`LICENSE.txt`) | SIL OFL 1.1 | `4,380` | `262481E844521B326F5ECD053E59B98C8B2DA78C8EE1BDBB6E8174305E54935A` |
| [ibm-plex-mono-regular.woff2](file:///C:/Projects/OrthoOS/frontend/public/fonts/ibm-plex-mono-regular.woff2) | `IBM/plex` release `@ibm/plex-mono@2.5.0` (`ibm-plex-mono.zip` verified against upstream GitHub SHA-256 `6d23f01257663d8cc49a0d64c22ced630b79e0e2a0ac08a0da86e9a38bbc481c` -> `fonts/complete/woff2/IBMPlexMono-Regular.woff2`) | SIL OFL 1.1 | `49,248` | `BA204497F16B6D334CEE9D1E963A831B73E3A56E1D6300A8489D18DF7214B350` (`wOF2` verified) |
| [IBM-Plex-LICENSE.txt](file:///C:/Projects/OrthoOS/frontend/public/fonts/IBM-Plex-LICENSE.txt) | `IBM/plex` release `@ibm/plex-mono@2.5.0` (`ibm-plex-mono/LICENSE.txt`) | SIL OFL 1.1 | `4,456` | `7E6B2818EDBD8F6A01AE80641CC8F16A51080D08FB4E532BE3A0B6F74ADB07DA` (verbatim upstream text; preserves upstream trailing space on line `21`) |
| [orthoos.svg](file:///C:/Projects/OrthoOS/frontend/public/orthoos.svg) | OrthoOS L1 Articulation vector favicon | Project UI asset | `404` | `99C7D43B91686C4BDF2CFC17D86F7BDC7FBB9946F6564F3E48598BE49CE1A260` |

### Type Scale & Weights

| Role | Size / Line-Height | Weight |
| :--- | :--- | :--- |
| Display | `36px / 44px` | `650` (fallback `600`) |
| Page heading | `28px / 36px` | `600` |
| Section heading | `20px / 28px` | `600` |
| Card heading | `16px / 24px` | `600` |
| Reading body | `16px / 26px` | `400` / `500` |
| Application body | `14px / 22px` | `400` / `500` |
| Supporting text | `12px / 18px` | `400` / `500` / `600` |
| Monospace (`code`, telemetry IDs) | `12px–14px / 20px` | `400` (`IBM Plex Mono`) |

---

## 4. Spacing, Radius, Control Sizing, Motion & Responsive Breakpoints

- **Spacing Base & Scale:** `4px` base (`4, 8, 12, 16, 24, 32, 40, 48, 64px`).
- **Corner Radius Scale:** `4px` (badges), `8px` (controls/inputs), `12px` (cards/dialogs), `16px` (featured containers).
- **Interactive Controls:** Minimum `40px` (`min-h-10`) desktop/standard height; minimum `48px` (`min-h-12`) compact touch targets.
- **Motion:** `120ms` micro-hover, `180ms` control/theme transition, `240ms` drawer/panel transitions; `prefers-reduced-motion: reduce` collapses animations/transitions cleanly.
- **Responsive Layout Contract (Tailwind `md: 768px`, `xl: 1200px` via `--breakpoint-xl: 75rem`):**

| Mode | Viewport Width | Grid & Padding | Chrome & Navigation | Card Grid Adaptation |
| :--- | :--- | :--- | :--- | :--- |
| **Compact** | `320–767px` | `4` columns, `16px` padding (`pb-24` clearance) | `56px` sticky header + fixed bottom nav (`Home`, `Plan`, `Atlas`, `Evidence`, `More` -> `Analytics`, `Settings`, `About`) | `1` col (`320px`) to `2` cols (`640–767px`) |
| **Medium** | `768–1199px` | `8` columns, `20px` padding | `64px` navigation rail + `64px` sticky header | `2` columns |
| **Expanded** | `1200px+` | `12` columns, `24px` padding | `248px` sidebar + `64px` sticky header | Up to `4` columns |

---

## 5. Routing, Appearance Persistence & Component Contracts

### Bounded Routing (`router.ts`)
- Seven static routes (`/`, `/plan`, `/atlas`, `/evidence`, `/analytics`, `/settings`, `/about`) + accessible 404 fallback ([NotFound.tsx](file:///C:/Projects/OrthoOS/frontend/src/pages/NotFound.tsx)).
- Uses genuine `<a href>` elements with `aria-current="page"`, preserving Ctrl/Cmd/Shift/middle-click and `target="_blank"`, plus `history.pushState` / `popstate` support, `document.title` updates, and post-navigation focus movement to `#main-content h1`.
- **Deployment SPA Fallback Requirement:** Future static web servers or CDN layers must rewrite unknown client routes to `/index.html` (`HTTP 200`) so direct refreshes on sub-routes resolve inside the React shell.

### Theme Persistence (`theme.ts`)
- Single shared React state synchronized with `localStorage` key `orthoos.theme` (`"light"` default or `"dark"`).
- Missing, invalid, or throwing storage access (`SecurityError`) safely defaults to `"light"` and never blocks in-memory theme switching; no other user data is stored.

### Documented Future Component States (Not Yet Implemented)

Future module implementations must explicitly handle all twelve states cleanly without faking metrics or omitting labels:

| State | Intended UX & Accessibility Contract |
| :--- | :--- |
| `loading` | Accessible `aria-busy="true"` region with deterministic skeleton/progress indicator (no layout shift). |
| `empty` | Neutral `bg-subtle` state explaining why no items exist yet and the permitted next action. |
| `error` | High-contrast error banner (`--status-error-fg` / `--status-error-bg`) with icon, non-sensitive detail, and safe retry if appropriate. |
| `offline` | Explicit connectivity banner indicating remote API/cloud inference is unreachable cleanly. |
| `partial` | Visual badge + text explaining which subset of research results loaded vs. omitted. |
| `stale` | Timestamped warning badge (`--status-warning-fg` / `--status-warning-bg`) noting cached data may be outdated. |
| `restricted` | Explicit RBAC/governance notice when an educational or sandbox boundary blocks an action. |
| `unavailable` | Neutral em dash (`—`) and `Not available` badge (`--status-unavailable-fg` / `--status-unavailable-bg`) when no live pipeline exists. |
| `selected` | `--selection-bg` / `--selection-text` plus semantic `aria-current` or `aria-selected` attribute. |
| `invalid` | Inline field message paired with `aria-invalid="true"` and `--status-error-fg` border/icon. |
| `disabled` | `--disabled-bg` / `--disabled-text` with native `disabled` attribute or `aria-disabled="true"` (no dead clicks masquerading as active controls). |
| `focus` | High-contrast `2px` solid `--focus-ring` outline with `2px` offset, never hidden behind sticky bars. |

---

## 6. Accessibility, Medical Safety & Future Workspace Requirements

- **Mandatory Non-Removable Boundary:** Every route (including `404`) displays `"Research and education only. Not for clinical diagnosis, treatment, or patient care."` via [ResearchDisclaimer](file:///C:/Projects/OrthoOS/frontend/src/components/ui.tsx).
- **Accessibility Safeguards:** Skip link (`Skip to main content`), semantic `<aside>`, `<nav>`, `<header>`, `<main>` landmarks, `Escape`-dismissible compact `More` menu returning focus cleanly to its trigger button, text+icon status badges (no color-only meaning), and no nonfunctional action buttons.
- **Future Module Workspaces (`OrthoPlan` / `OrthoAtlas` / `OrthoEvidence` / `OrthoAnalytics`):**
  - `OrthoPlan` & `OrthoAtlas` must use the dedicated neutral dark `--imaging-canvas` (`#09090B`) with `--imaging-overlay` (`#D4D4D4`) annotations, strictly synthetic/de-identified studies, and zero invented clinical confidence scores.
  - All future LLM, embedding, and imaging inference requests remain exclusively cloud-hosted with visible `--status-ai-fg` / `--status-ai-bg` attribution and human-review requirements.

import { AppLink, StatusBadge, type StatusVariant, SurfaceCard } from "../components/ui.tsx";

export type ModuleKey = "plan" | "atlas" | "evidence" | "analytics";

interface ModuleSpec {
  heading: string;
  accentText: string;
  accentBorder: string;
  badgeVariant: StatusVariant;
  badgeLabel: string;
  purpose: string;
  plannedScope: string;
}

const MODULE_SPECS: Record<ModuleKey, ModuleSpec> = {
  plan: {
    heading: "OrthoPlan",
    accentText: "text-accent-plan",
    accentBorder: "border-t-accent-plan",
    badgeVariant: "info",
    badgeLabel: "Planned module",
    purpose:
      "Research workspace for organizing de-identified X-ray, CT, and MRI studies and reviewing supported imaging series with remote experimental model endpoints.",
    plannedScope:
      "Imaging ingestion, Cornerstone3D viewing, and DICOM header sanitization are not implemented yet and remain scheduled for future phases.",
  },
  atlas: {
    heading: "OrthoAtlas",
    accentText: "text-accent-atlas",
    accentBorder: "border-t-accent-atlas",
    badgeVariant: "info",
    badgeLabel: "Planned module",
    purpose:
      "Educational 3D anatomical and fracture reference visualization workspace intended purely for anatomy and teaching exploration.",
    plannedScope:
      "Three.js 3D scenes and anatomical models are not installed or implemented yet in this foundation shell.",
  },
  evidence: {
    heading: "OrthoEvidence",
    accentText: "text-accent-evidence",
    accentBorder: "border-t-accent-evidence",
    badgeVariant: "ai",
    badgeLabel: "Planned AI module",
    purpose:
      "Citation-grounded orthopedic literature retrieval and evidence synthesis powered exclusively by remote cloud LLM and embedding endpoints.",
    plannedScope:
      "No RAG pipeline, pgvector index, or remote AI API connection is active in this phase. Future AI outputs will require human review.",
  },
  analytics: {
    heading: "OrthoAnalytics",
    accentText: "text-accent-analytics",
    accentBorder: "border-t-accent-analytics",
    badgeVariant: "unavailable",
    badgeLabel: "Planned module",
    purpose:
      "Operational pipeline telemetry and AI benchmark evaluation workspace backed by curated Medallion Gold research datasets.",
    plannedScope:
      "No real analytics, Databricks, Snowflake, or Fabric pipelines are connected in this frontend shell.",
  },
};

interface ModulePageProps {
  moduleKey: ModuleKey;
  onNavigate: (to: string) => void;
}

export function ModulePage({ moduleKey, onNavigate }: ModulePageProps) {
  const spec = MODULE_SPECS[moduleKey];

  return (
    <div className="col-span-4 space-y-6 md:col-span-8 xl:col-span-12">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1
            tabIndex={-1}
            className={`text-[28px] leading-9 font-semibold tracking-tight outline-none ${spec.accentText}`}
          >
            {spec.heading}
          </h1>
          <StatusBadge variant={spec.badgeVariant} label={spec.badgeLabel} />
        </div>
        <p className="max-w-3xl text-base leading-[26px] text-secondary">{spec.purpose}</p>
      </div>

      <SurfaceCard className={`border-t-4 ${spec.accentBorder}`}>
        <h2 className="text-xl leading-7 font-semibold text-primary">Implementation status</h2>
        <p className="mt-2 max-w-3xl text-sm leading-[22px] text-secondary">{spec.plannedScope}</p>

        <div className="mt-6">
          <AppLink
            to="/"
            onNavigate={onNavigate}
            className="inline-flex min-h-10 items-center rounded-lg bg-action-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors duration-[180ms] hover:bg-action-hover active:bg-action-pressed"
          >
            Return to Research overview
          </AppLink>
        </div>
      </SurfaceCard>
    </div>
  );
}

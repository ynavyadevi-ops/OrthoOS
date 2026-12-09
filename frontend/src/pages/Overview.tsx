import { AppLink, MetricCard, StatusBadge, SurfaceCard } from "../components/ui.tsx";

interface OverviewProps {
  onNavigate: (to: string) => void;
}

const OVERVIEW_METRICS = [
  {
    title: "Active Research Studies",
    value: "—",
    statusLabel: "Not available",
    detail: "No research study store is connected in this shell phase.",
  },
  {
    title: "Imaging Series Indexed",
    value: "—",
    statusLabel: "Not available",
    detail: "Imaging metadata pipelines remain planned for future phases.",
  },
  {
    title: "Evidence Citations Logged",
    value: "—",
    statusLabel: "Not available",
    detail: "Literature retrieval and citation RAG remain planned.",
  },
  {
    title: "Evaluation Benchmark Runs",
    value: "—",
    statusLabel: "Not available",
    detail: "Cloud model evaluations have not started.",
  },
] as const;

const MODULE_LINKS = [
  {
    path: "/plan",
    name: "OrthoPlan",
    accentBorder: "border-t-accent-plan",
    accentText: "text-accent-plan",
    summary: "Experimental X-ray, CT, and MRI organization and remote imaging analysis.",
  },
  {
    path: "/atlas",
    name: "OrthoAtlas",
    accentBorder: "border-t-accent-atlas",
    accentText: "text-accent-atlas",
    summary: "Educational 3D anatomical and fracture reference visualization.",
  },
  {
    path: "/evidence",
    name: "OrthoEvidence",
    accentBorder: "border-t-accent-evidence",
    accentText: "text-accent-evidence",
    summary: "Citation-grounded orthopedic literature retrieval via remote cloud AI.",
  },
  {
    path: "/analytics",
    name: "OrthoAnalytics",
    accentBorder: "border-t-accent-analytics",
    accentText: "text-accent-analytics",
    summary: "Medallion research pipeline and evaluation analytics.",
  },
] as const;

export function Overview({ onNavigate }: OverviewProps) {
  return (
    <>
      <div className="col-span-4 space-y-2 md:col-span-8 xl:col-span-12">
        <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
          Orthopedic research intelligence
        </p>
        <h1
          tabIndex={-1}
          className="text-[28px] leading-9 font-semibold tracking-tight text-primary outline-none xl:text-[36px] xl:leading-[44px] xl:font-[650]"
        >
          Research overview
        </h1>
        <p className="text-base leading-[26px] text-secondary">Precision meets discovery.</p>
      </div>

      {OVERVIEW_METRICS.map((metric) => (
        <MetricCard
          key={metric.title}
          title={metric.title}
          value={metric.value}
          statusLabel={metric.statusLabel}
          detail={metric.detail}
        />
      ))}

      <div className="col-span-4 md:col-span-8 xl:col-span-8">
        <SurfaceCard>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl leading-7 font-semibold text-primary">Planned modules</h2>
            <StatusBadge variant="info" label="Shell placeholders" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {MODULE_LINKS.map((mod) => (
              <AppLink
                key={mod.path}
                to={mod.path}
                onNavigate={onNavigate}
                className={`group flex flex-col justify-between gap-3 rounded-lg border border-border-subtle border-t-4 bg-subtle p-4 transition-colors duration-[120ms] hover:border-action-primary ${mod.accentBorder}`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-base leading-6 font-semibold ${mod.accentText}`}>
                      {mod.name}
                    </span>
                    <StatusBadge variant="unavailable" label="Planned" />
                  </div>
                  <p className="text-sm leading-[22px] text-secondary">{mod.summary}</p>
                </div>
                <span className="text-xs font-semibold text-action-primary group-hover:text-action-hover">
                  Open {mod.name} placeholder →
                </span>
              </AppLink>
            ))}
          </div>
        </SurfaceCard>
      </div>

      <div className="col-span-4 md:col-span-8 xl:col-span-4">
        <SurfaceCard className="h-full">
          <h2 className="mb-4 text-xl leading-7 font-semibold text-primary">System availability</h2>
          <dl className="space-y-3">
            <div className="rounded-lg border border-border-subtle bg-subtle p-3">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-sm font-semibold text-primary">Backend API</dt>
                <StatusBadge variant="unavailable" label="Not connected" />
              </div>
              <dd className="mt-1 text-xs leading-[18px] text-secondary">
                Communication is not implemented in the frontend shell phase.
              </dd>
            </div>

            <div className="rounded-lg border border-border-subtle bg-subtle p-3">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-sm font-semibold text-primary">Database</dt>
                <StatusBadge variant="info" label="Planned" />
              </div>
              <dd className="mt-1 text-xs leading-[18px] text-secondary">
                PostgreSQL and pgvector storage are scheduled for later phases.
              </dd>
            </div>

            <div className="rounded-lg border border-border-subtle bg-subtle p-3">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-sm font-semibold text-primary">Cloud AI</dt>
                <StatusBadge variant="ai" label="Planned" />
              </div>
              <dd className="mt-1 text-xs leading-[18px] text-secondary">
                All actual AI inference and embeddings remain remote cloud-only.
              </dd>
            </div>
          </dl>
        </SurfaceCard>
      </div>
    </>
  );
}

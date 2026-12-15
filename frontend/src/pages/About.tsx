import { AppLink, StatusBadge, SurfaceCard } from "../components/ui.tsx";

interface AboutProps {
  onNavigate: (to: string) => void;
}

export function About({ onNavigate }: AboutProps) {
  return (
    <div className="col-span-4 space-y-6 md:col-span-8 xl:col-span-12">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1
            tabIndex={-1}
            className="text-[28px] leading-9 font-semibold tracking-tight text-primary outline-none"
          >
            About OrthoOS
          </h1>
          <StatusBadge variant="warning" label="Research prototype" />
        </div>
        <p className="max-w-3xl text-base leading-[26px] text-secondary">
          OrthoOS — Orthopedic research intelligence. Precision meets discovery.
        </p>
      </div>

      <SurfaceCard>
        <h2 className="text-xl leading-7 font-semibold text-primary">
          Scope, safety, and regulatory boundaries
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-[22px] text-secondary">
          <li>
            OrthoOS is strictly a research and educational software engineering prototype. It is{" "}
            <strong className="font-semibold text-primary">
              not a clinically validated medical device
            </strong>{" "}
            and carries no diagnostic, therapeutic, or regulatory authorization.
          </li>
          <li>
            No real patient Protected Health Information (PHI), raw clinical DICOM studies, or
            personally identifiable records may be entered or uploaded.
          </li>
          <li>
            All future AI inference, multimodal medical model calls, and text embeddings run
            exclusively through authenticated remote cloud endpoints, never on the local host.
          </li>
          <li>
            Bundled local web fonts (Inter v4.1 variable and IBM Plex Mono Regular under SIL OFL
            1.1) are served offline from <code className="font-mono">/fonts/</code> without remote
            runtime requests.
          </li>
          <li>
            Deployment note: static hosting or reverse proxies in future deployment phases must
            provide an SPA fallback to <code className="font-mono">/index.html</code> so direct
            route navigation and browser refresh resolve cleanly through the application shell.
          </li>
        </ul>

        <div className="mt-6">
          <AppLink
            to="/"
            onNavigate={onNavigate}
            className="inline-flex min-h-10 items-center rounded-lg border border-border-control bg-subtle px-4 py-2 text-sm font-semibold text-primary transition-colors duration-[180ms] hover:border-action-primary"
          >
            Return to Research overview
          </AppLink>
        </div>
      </SurfaceCard>
    </div>
  );
}

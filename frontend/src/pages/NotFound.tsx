import { AppLink, StatusBadge, SurfaceCard } from "../components/ui.tsx";

interface NotFoundProps {
  requestedPath: string;
  onNavigate: (to: string) => void;
}

export function NotFound({ requestedPath, onNavigate }: NotFoundProps) {
  return (
    <div className="col-span-4 space-y-6 md:col-span-8 xl:col-span-12">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1
            tabIndex={-1}
            className="text-[28px] leading-9 font-semibold tracking-tight text-primary outline-none"
          >
            Page not found
          </h1>
          <StatusBadge variant="error" label="404 route" />
        </div>
        <p className="text-base leading-[26px] text-secondary">
          The requested path <code className="font-mono text-primary">{requestedPath}</code> is not
          part of the OrthoOS shell route table.
        </p>
      </div>

      <SurfaceCard>
        <p className="text-sm leading-[22px] text-secondary">
          Use the navigation landmarks or return directly to the main Research overview.
        </p>
        <div className="mt-5">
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

import { StatusBadge, type StatusVariant } from "./ui.tsx";
import { useApiHealth, type ApiHealthState } from "../hooks/useApiHealth.ts";

function getBadgeConfig(state: ApiHealthState): { variant: StatusVariant; label: string } {
  switch (state.status) {
    case "checking":
      return { variant: "info", label: "Checking" };
    case "connected":
      return { variant: "success", label: "Connected" };
    case "unavailable":
      return { variant: "unavailable", label: "Unavailable" };
    case "error":
      return { variant: "error", label: "Check failed" };
  }
}

function getAnnouncementText(state: ApiHealthState): string {
  switch (state.status) {
    case "checking":
      return "Checking backend API availability...";
    case "connected":
      return "Last check successful.";
    case "unavailable":
    case "error":
      return state.message;
  }
}

export function BackendApiStatus() {
  const { state, isChecking, refresh } = useApiHealth();
  const badge = getBadgeConfig(state);
  const buttonLabel = isChecking ? "Checking…" : state.status === "connected" ? "Refresh" : "Retry";

  return (
    <div aria-busy={isChecking} className="rounded-lg border border-border-subtle bg-subtle p-3">
      <div className="flex items-center justify-between gap-2">
        <dt className="text-sm font-semibold text-primary">Backend API</dt>
        <dd className="m-0 shrink-0">
          <StatusBadge variant={badge.variant} label={badge.label} />
        </dd>
      </div>

      <dd className="m-0 mt-2 space-y-2.5 text-xs leading-[18px] text-secondary">
        <p role="status" aria-live="polite" aria-atomic="true">
          {getAnnouncementText(state)}
        </p>

        {state.status === "connected" ? (
          <div className="space-y-2 rounded-md border border-border-subtle bg-surface p-2.5">
            <dl className="flex flex-wrap gap-x-4 gap-y-1.5">
              <div>
                <dt className="text-[11px] font-medium text-secondary">Service</dt>
                <dd className="m-0 font-mono text-primary">{state.health.service}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-secondary">Version</dt>
                <dd className="m-0 font-mono text-primary">{state.health.version}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-secondary">Environment</dt>
                <dd className="m-0 font-mono text-primary">{state.health.environment}</dd>
              </div>
            </dl>
            <p className="text-[11px] leading-4 text-secondary">
              API HTTP liveness only — does not verify database, cloud AI or clinical readiness.
            </p>
          </div>
        ) : null}

        <div>
          <button
            type="button"
            onClick={refresh}
            disabled={isChecking}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg border border-border-control bg-surface px-3 py-2 text-xs leading-4 font-semibold text-primary transition-[border-color] duration-[120ms] hover:border-action-primary hover:text-action-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-disabled-bg disabled:text-disabled-text"
          >
            {buttonLabel}
          </button>
        </div>
      </dd>
    </div>
  );
}

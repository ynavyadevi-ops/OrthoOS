import type { AnchorHTMLAttributes, ReactNode } from "react";
import { shouldHandleClientNavigation } from "../router.ts";
import type { ThemeMode } from "../theme.ts";

export const MANDATORY_RESEARCH_DISCLAIMER =
  "Research and education only. Not for clinical diagnosis, treatment, or patient care.";

export type StatusVariant = "success" | "warning" | "error" | "info" | "ai" | "unavailable";

const STATUS_STYLE_MAP: Record<StatusVariant, string> = {
  success: "bg-status-success-bg text-status-success-fg",
  warning: "bg-status-warning-bg text-status-warning-fg",
  error: "bg-status-error-bg text-status-error-fg",
  info: "bg-status-info-bg text-status-info-fg",
  ai: "bg-status-ai-bg text-status-ai-fg",
  unavailable: "bg-status-unavailable-bg text-status-unavailable-fg",
};

interface StatusIconProps {
  variant: StatusVariant;
}

function StatusIcon({ variant }: StatusIconProps) {
  if (variant === "success") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "warning" || variant === "error") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth={1.6} />
        <path
          d="M8 5 V8.5 M8 11 H8.01"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (variant === "unavailable") {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth={1.6} />
        <path d="M5 8 H11" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth={1.6} />
      <path d="M8 7 V11 M8 5 H8.01" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

interface StatusBadgeProps {
  variant: StatusVariant;
  label: string;
}

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs leading-4 font-semibold whitespace-nowrap ${STATUS_STYLE_MAP[variant]}`}
    >
      <StatusIcon variant={variant} />
      <span>{label}</span>
    </span>
  );
}

interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  onNavigate: (to: string) => void;
  children: ReactNode;
}

export function AppLink({ to, onNavigate, onClick, target, children, ...rest }: AppLinkProps) {
  return (
    <a
      href={to}
      target={target}
      onClick={(event) => {
        onClick?.(event);
        if (shouldHandleClientNavigation(event, target)) {
          event.preventDefault();
          onNavigate(to);
        }
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
}

export function SurfaceCard({ children, className = "" }: SurfaceCardProps) {
  return (
    <section
      className={`rounded-xl border border-border-subtle bg-surface p-5 shadow-xs ${className}`}
    >
      {children}
    </section>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  statusLabel: string;
  detail: string;
}

export function MetricCard({ title, value, statusLabel, detail }: MetricCardProps) {
  return (
    <div className="col-span-4 flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4 sm:col-span-2 md:col-span-4 xl:col-span-3">
      <h2 className="text-sm leading-5 font-semibold text-secondary">{title}</h2>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-2xl leading-8 font-semibold text-primary">{value}</p>
        <StatusBadge variant="unavailable" label={statusLabel} />
      </div>
      <p className="text-xs leading-[18px] text-secondary">{detail}</p>
    </div>
  );
}

interface ThemeToggleButtonProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeToggleButton({ theme, onToggle }: ThemeToggleButtonProps) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isDark}
      aria-label={`Appearance mode: ${isDark ? "Dark" : "Light"}. Switch to ${isDark ? "Light" : "Dark"}.`}
      className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border-control bg-subtle px-3 py-2 text-sm leading-5 font-medium text-primary transition-[border-color] duration-[180ms] hover:border-action-primary"
    >
      <span
        className="inline-block h-2.5 w-2.5 rounded-full bg-action-primary"
        aria-hidden="true"
      />
      <span>{isDark ? "Dark" : "Light"} mode</span>
    </button>
  );
}

export function ResearchDisclaimer() {
  return (
    <div
      role="region"
      aria-label="Research and educational boundary disclaimer"
      className="border-b border-border-subtle bg-navigation px-4 py-2.5 text-xs leading-[18px] font-medium text-inverse md:px-5 xl:px-6"
    >
      <div className="flex items-center gap-2">
        <StatusIcon variant="info" />
        <span>{MANDATORY_RESEARCH_DISCLAIMER}</span>
      </div>
    </div>
  );
}

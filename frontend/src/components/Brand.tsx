interface LogoMarkProps {
  size?: number;
  className?: string;
}

export const ORTHOOS_LOGO_PATH =
  "M17 5 C7 5 4 13 11 19 L17 24 L11 29 C4 35 7 43 17 43 H31 C41 43 44 35 37 29 L31 24 L37 19 C44 13 41 5 31 5 Z M17 24 H31";

export function LogoMark({ size = 32, className = "" }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d={ORTHOOS_LOGO_PATH}
        fill="none"
        stroke="#38BDF8"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface BrandProps {
  compact?: boolean;
  onDark?: boolean;
}

export function Brand({ compact = false, onDark = true }: BrandProps) {
  const titleColor = onDark ? "text-inverse" : "text-primary";
  const subtitleColor = onDark ? "text-[#CBD5E1]" : "text-secondary";

  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navigation p-1.5 ring-1 ring-white/15"
        aria-hidden="true"
      >
        <LogoMark size={28} />
      </span>
      {!compact ? (
        <span className="min-w-0 flex-1">
          <span
            className={`block text-base leading-tight font-semibold tracking-tight ${titleColor}`}
          >
            OrthoOS
          </span>
          <span
            className={`block text-xs leading-4 whitespace-normal break-words ${subtitleColor}`}
          >
            Orthopedic research intelligence
          </span>
        </span>
      ) : (
        <span className="sr-only">OrthoOS — Orthopedic research intelligence</span>
      )}
    </span>
  );
}

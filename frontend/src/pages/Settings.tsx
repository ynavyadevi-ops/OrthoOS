import { StatusBadge, SurfaceCard } from "../components/ui.tsx";
import { THEME_STORAGE_KEY, type ThemeMode } from "../theme.ts";

interface SettingsProps {
  theme: ThemeMode;
  onSelectTheme: (nextTheme: ThemeMode) => void;
}

const THEME_OPTIONS: readonly { mode: ThemeMode; label: string; description: string }[] = [
  {
    mode: "light",
    label: "Light appearance (Default)",
    description:
      "Cool clinical canvas (#F5F7FA) with white surfaces (#FFFFFF) and high-contrast slate text.",
  },
  {
    mode: "dark",
    label: "Dark appearance",
    description: "Deep clinical navy canvas (#0B1220) with elevated slate surfaces (#172033).",
  },
];

export function Settings({ theme, onSelectTheme }: SettingsProps) {
  return (
    <div className="col-span-4 space-y-6 md:col-span-8 xl:col-span-12">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1
            tabIndex={-1}
            className="text-[28px] leading-9 font-semibold tracking-tight text-primary outline-none"
          >
            Appearance settings
          </h1>
          <StatusBadge variant="info" label={`Active: ${theme}`} />
        </div>
        <p className="max-w-3xl text-base leading-[26px] text-secondary">
          Configure the local Clinical Precision theme preference. Controls stay synchronized with
          the header appearance toggle.
        </p>
      </div>

      <SurfaceCard>
        <h2 className="text-xl leading-7 font-semibold text-primary">Theme preference</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {THEME_OPTIONS.map((option) => {
            const isSelected = theme === option.mode;
            return (
              <button
                key={option.mode}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectTheme(option.mode)}
                className={`flex min-h-12 cursor-pointer flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors duration-[180ms] ${
                  isSelected
                    ? "border-action-primary bg-selection-bg text-selection-text"
                    : "border-border-control bg-subtle text-primary hover:border-action-primary"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-base leading-6 font-semibold">{option.label}</span>
                  <span className="font-mono text-xs font-semibold">
                    {isSelected ? "Selected" : "Available"}
                  </span>
                </div>
                <span className="text-sm leading-[22px] text-secondary">{option.description}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs leading-[18px] text-secondary">
          Stored strictly under local storage key{" "}
          <code className="font-mono text-primary">{THEME_STORAGE_KEY}</code> (
          <code className="font-mono">light</code> or <code className="font-mono">dark</code> only).
          Missing, invalid, or inaccessible storage falls back safely to{" "}
          <code className="font-mono">light</code>. No other user data is stored.
        </p>
      </SurfaceCard>
    </div>
  );
}

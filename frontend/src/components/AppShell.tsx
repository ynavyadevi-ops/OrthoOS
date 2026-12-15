import type { ReactNode } from "react";
import type { ThemeMode } from "../theme.ts";
import { Brand } from "./Brand.tsx";
import { Navigation } from "./Navigation.tsx";
import { AppLink, ResearchDisclaimer, ThemeToggleButton } from "./ui.tsx";

interface AppShellProps {
  currentPath: string;
  sectionLabel: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (to: string) => void;
  children: ReactNode;
}

export function AppShell({
  currentPath,
  sectionLabel,
  theme,
  onToggleTheme,
  onNavigate,
  children,
}: AppShellProps) {
  return (
    <div
      data-theme={theme}
      data-testid="orthoos-shell"
      className="flex min-h-screen bg-canvas text-primary transition-colors duration-[180ms]"
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navigation currentPath={currentPath} onNavigate={onNavigate} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 md:h-16 md:px-5 xl:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <AppLink to="/" onNavigate={onNavigate} className="md:hidden">
              <Brand compact onDark={false} />
            </AppLink>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-primary">OrthoOS</p>
              <p className="truncate text-xs text-secondary">{sectionLabel}</p>
            </div>
          </div>

          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
        </header>

        <ResearchDisclaimer />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 pt-4 pb-24 md:px-5 md:py-5 xl:px-6 xl:py-6"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-4 gap-4 md:grid-cols-8 md:gap-5 xl:grid-cols-12 xl:gap-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

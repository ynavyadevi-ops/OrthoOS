import { useEffect, useId, useRef, useState } from "react";
import { APP_ROUTES, type AppRoute, type RouteId } from "../router.ts";
import { Brand } from "./Brand.tsx";
import { AppLink } from "./ui.tsx";

interface NavIconProps {
  id: RouteId | "more";
}

function NavIcon({ id }: NavIconProps) {
  switch (id) {
    case "overview":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth={1.6} />
          <rect
            x="11"
            y="3"
            width="6"
            height="6"
            rx="1.5"
            stroke="currentColor"
            strokeWidth={1.6}
          />
          <rect
            x="3"
            y="11"
            width="6"
            height="6"
            rx="1.5"
            stroke="currentColor"
            strokeWidth={1.6}
          />
          <rect
            x="11"
            y="11"
            width="6"
            height="6"
            rx="1.5"
            stroke="currentColor"
            strokeWidth={1.6}
          />
        </svg>
      );
    case "plan":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth={1.6} />
          <path
            d="M7 10 H13 M10 7 V13"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </svg>
      );
    case "atlas":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={1.6} />
          <path
            d="M3.5 10 H16.5 M10 3 C12.5 5.5 12.5 14.5 10 17"
            stroke="currentColor"
            strokeWidth={1.4}
          />
        </svg>
      );
    case "evidence":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M5 3.5 H13.5 L16 6 V16.5 H5 V3.5 Z"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <path
            d="M7.5 9 H13.5 M7.5 12.5 H12"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </svg>
      );
    case "analytics":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M4 15.5 V10.5 M8.5 15.5 V6.5 M13 15.5 V9 M17 15.5 V4.5"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="2.75" stroke="currentColor" strokeWidth={1.6} />
          <path
            d="M10 3.2 V5 M10 15 V16.8 M3.2 10 H5 M15 10 H16.8 M5.2 5.2 L6.5 6.5 M13.5 13.5 L14.8 14.8 M14.8 5.2 L13.5 6.5 M6.5 13.5 L5.2 14.8"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={1.6} />
          <path
            d="M10 9 V14 M10 6.5 H10.01"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </svg>
      );
    case "more":
      return (
        <svg
          viewBox="0 0 20 20"
          className="h-5 w-5 shrink-0"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="5" cy="10" r="1.5" />
          <circle cx="10" cy="10" r="1.5" />
          <circle cx="15" cy="10" r="1.5" />
        </svg>
      );
  }
}

interface NavigationProps {
  currentPath: string;
  onNavigate: (to: string) => void;
}

const MOBILE_PRIMARY_PATHS: readonly AppRoute["path"][] = ["/", "/plan", "/atlas", "/evidence"];
const MOBILE_MORE_PATHS: readonly AppRoute["path"][] = ["/analytics", "/settings", "/about"];

const COMPACT_LABELS: Record<RouteId, string> = {
  overview: "Home",
  plan: "Plan",
  atlas: "Atlas",
  evidence: "Evidence",
  analytics: "Analytics",
  settings: "Settings",
  about: "About",
};

export function Navigation({ currentPath, onNavigate }: NavigationProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreMenuId = useId();
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);
  const moreMenuContainerRef = useRef<HTMLDivElement | null>(null);

  const mobilePrimaryRoutes = APP_ROUTES.filter((route) =>
    MOBILE_PRIMARY_PATHS.includes(route.path),
  );
  const mobileMoreRoutes = APP_ROUTES.filter((route) => MOBILE_MORE_PATHS.includes(route.path));
  const isMoreRouteActive = mobileMoreRoutes.some((route) => route.path === currentPath);

  useEffect(() => {
    if (!moreOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        moreMenuContainerRef.current &&
        !moreMenuContainerRef.current.contains(target) &&
        moreButtonRef.current &&
        !moreButtonRef.current.contains(target)
      ) {
        setMoreOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [moreOpen]);

  const handleMobileNavigate = (to: string) => {
    setMoreOpen(false);
    onNavigate(to);
  };

  return (
    <>
      {/* Medium (64px rail, 768–1199px) and Expanded (248px sidebar, 1200px+) */}
      <aside className="hidden shrink-0 border-r border-white/10 bg-navigation text-inverse md:flex md:w-16 md:flex-col xl:w-[248px]">
        <div className="flex min-h-16 items-center border-b border-white/10 px-3 py-2.5 xl:px-4">
          <AppLink
            to="/"
            onNavigate={onNavigate}
            className="block w-full min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-active"
          >
            <span className="xl:hidden">
              <Brand compact onDark />
            </span>
            <span className="hidden xl:block">
              <Brand onDark />
            </span>
          </AppLink>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-2 xl:p-3">
          {APP_ROUTES.map((route) => {
            const isActive = currentPath === route.path;
            return (
              <AppLink
                key={route.path}
                to={route.path}
                onNavigate={onNavigate}
                aria-current={isActive ? "page" : undefined}
                title={route.navLabel}
                className={`flex min-h-10 items-center justify-center gap-3 rounded-lg px-2 py-2 text-sm leading-5 font-medium transition-colors duration-[120ms] xl:justify-start xl:px-3 ${
                  isActive
                    ? "bg-selection-bg text-selection-text"
                    : "text-[#CBD5E1] hover:bg-white/10 hover:text-inverse"
                }`}
              >
                <NavIcon id={route.id} />
                <span className="sr-only xl:not-sr-only">{route.navLabel}</span>
              </AppLink>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-4 text-xs leading-[18px] text-[#94A3B8] xl:block">
          OrthoOS Foundation Shell
        </div>
      </aside>

      {/* Compact (<768px) Bottom Navigation + More Menu */}
      <div className="md:hidden">
        {moreOpen ? (
          <div
            ref={moreMenuContainerRef}
            id={moreMenuId}
            role="region"
            aria-label="More navigation routes"
            className="fixed right-3 bottom-[4.5rem] left-3 z-50 rounded-xl border border-border-subtle bg-surface p-2 shadow-lg"
          >
            <div className="mb-1 flex items-center justify-between border-b border-border-subtle px-2 py-1.5">
              <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                More sections
              </span>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  moreButtonRef.current?.focus();
                }}
                aria-label="Close more navigation menu"
                className="min-h-8 cursor-pointer rounded-md px-2 text-xs font-medium text-secondary hover:bg-subtle hover:text-primary"
              >
                Close
              </button>
            </div>
            <ul className="space-y-1">
              {mobileMoreRoutes.map((route) => {
                const isActive = currentPath === route.path;
                return (
                  <li key={route.path}>
                    <AppLink
                      to={route.path}
                      onNavigate={handleMobileNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive
                          ? "bg-selection-bg text-selection-text"
                          : "text-primary hover:bg-subtle"
                      }`}
                    >
                      <NavIcon id={route.id} />
                      <span>{route.navLabel}</span>
                    </AppLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <nav
          aria-label="Compact bottom navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-navigation text-inverse"
        >
          <ul className="grid grid-cols-5">
            {mobilePrimaryRoutes.map((route) => {
              const isActive = currentPath === route.path;
              return (
                <li key={route.path}>
                  <AppLink
                    to={route.path}
                    onNavigate={handleMobileNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-12 flex-col items-center justify-center gap-0.5 border-t-2 px-1 py-1.5 text-[11px] leading-4 focus-visible:outline-nav-active ${
                      isActive
                        ? "border-nav-active font-semibold text-nav-active"
                        : "border-transparent font-medium text-[#CBD5E1] hover:text-inverse"
                    }`}
                  >
                    <NavIcon id={route.id} />
                    <span className={isActive ? "underline decoration-2 underline-offset-4" : ""}>
                      {COMPACT_LABELS[route.id]}
                    </span>
                  </AppLink>
                </li>
              );
            })}
            <li>
              <button
                ref={moreButtonRef}
                type="button"
                aria-expanded={moreOpen}
                aria-controls={moreMenuId}
                aria-label="More navigation sections"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`flex min-h-12 w-full cursor-pointer flex-col items-center justify-center gap-0.5 border-t-2 px-1 py-1.5 text-[11px] leading-4 focus-visible:outline-nav-active ${
                  moreOpen || isMoreRouteActive
                    ? "border-nav-active font-semibold text-nav-active"
                    : "border-transparent font-medium text-[#CBD5E1] hover:text-inverse"
                }`}
              >
                <NavIcon id="more" />
                <span
                  className={
                    moreOpen || isMoreRouteActive ? "underline decoration-2 underline-offset-4" : ""
                  }
                >
                  More
                </span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}

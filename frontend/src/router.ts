import type { MouseEvent } from "react";

export type RouteId =
  "overview" | "plan" | "atlas" | "evidence" | "analytics" | "settings" | "about";

export type ModuleAccentKey = "plan" | "atlas" | "evidence" | "analytics";

export interface AppRoute {
  id: RouteId;
  path: "/" | "/plan" | "/atlas" | "/evidence" | "/analytics" | "/settings" | "/about";
  title: string;
  navLabel: string;
  heading: string;
  accent?: ModuleAccentKey;
}

export const APP_ROUTES: readonly AppRoute[] = [
  {
    id: "overview",
    path: "/",
    title: "Research Overview — OrthoOS",
    navLabel: "Overview",
    heading: "Research overview",
  },
  {
    id: "plan",
    path: "/plan",
    title: "OrthoPlan — OrthoOS",
    navLabel: "OrthoPlan",
    heading: "OrthoPlan",
    accent: "plan",
  },
  {
    id: "atlas",
    path: "/atlas",
    title: "OrthoAtlas — OrthoOS",
    navLabel: "OrthoAtlas",
    heading: "OrthoAtlas",
    accent: "atlas",
  },
  {
    id: "evidence",
    path: "/evidence",
    title: "OrthoEvidence — OrthoOS",
    navLabel: "OrthoEvidence",
    heading: "OrthoEvidence",
    accent: "evidence",
  },
  {
    id: "analytics",
    path: "/analytics",
    title: "OrthoAnalytics — OrthoOS",
    navLabel: "OrthoAnalytics",
    heading: "OrthoAnalytics",
    accent: "analytics",
  },
  {
    id: "settings",
    path: "/settings",
    title: "Settings — OrthoOS",
    navLabel: "Settings",
    heading: "Appearance settings",
  },
  {
    id: "about",
    path: "/about",
    title: "About — OrthoOS",
    navLabel: "About",
    heading: "About OrthoOS",
  },
] as const;

export const NOT_FOUND_TITLE = "Page Not Found — OrthoOS";

export function normalizePathname(pathname: string): string {
  if (!pathname) {
    return "/";
  }
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function resolveRoute(pathname: string): AppRoute | null {
  const normalized = normalizePathname(pathname);
  return APP_ROUTES.find((route) => route.path === normalized) ?? null;
}

export function shouldHandleClientNavigation(
  event: MouseEvent<HTMLAnchorElement>,
  target?: string,
): boolean {
  if (event.defaultPrevented || event.button !== 0) {
    return false;
  }
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  if (target && target !== "_self") {
    return false;
  }
  return true;
}

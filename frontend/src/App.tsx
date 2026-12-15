import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "./components/AppShell.tsx";
import { About } from "./pages/About.tsx";
import { ModulePage } from "./pages/ModulePage.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Overview } from "./pages/Overview.tsx";
import { Settings } from "./pages/Settings.tsx";
import { NOT_FOUND_TITLE, normalizePathname, resolveRoute } from "./router.ts";
import { applyThemeToDocument, persistTheme, readStoredTheme, type ThemeMode } from "./theme.ts";

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? normalizePathname(window.location.pathname) : "/",
  );
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());
  const shouldMoveFocusRef = useRef<boolean>(false);

  const activeRoute = resolveRoute(pathname);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    document.title = activeRoute ? activeRoute.title : NOT_FOUND_TITLE;
    if (shouldMoveFocusRef.current) {
      shouldMoveFocusRef.current = false;
      const heading = document.querySelector<HTMLHeadingElement>("#main-content h1");
      heading?.focus();
    }
  }, [activeRoute, pathname]);

  useEffect(() => {
    const handlePopState = () => {
      shouldMoveFocusRef.current = true;
      setPathname(normalizePathname(window.location.pathname));
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const handleNavigate = useCallback((to: string) => {
    const targetPath = normalizePathname(to);
    const currentBrowserPath = normalizePathname(window.location.pathname);

    if (targetPath !== currentBrowserPath) {
      window.history.pushState({}, "", targetPath);
    }
    shouldMoveFocusRef.current = true;
    setPathname(targetPath);
  }, []);

  const handleSelectTheme = useCallback((nextTheme: ThemeMode) => {
    applyThemeToDocument(nextTheme);
    persistTheme(nextTheme);
    setTheme(nextTheme);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: ThemeMode = current === "light" ? "dark" : "light";
      applyThemeToDocument(next);
      persistTheme(next);
      return next;
    });
  }, []);

  const sectionLabel = activeRoute ? activeRoute.heading : "Page not found";

  return (
    <AppShell
      currentPath={pathname}
      sectionLabel={sectionLabel}
      theme={theme}
      onToggleTheme={handleToggleTheme}
      onNavigate={handleNavigate}
    >
      {!activeRoute ? (
        <NotFound requestedPath={pathname} onNavigate={handleNavigate} />
      ) : activeRoute.id === "overview" ? (
        <Overview onNavigate={handleNavigate} />
      ) : activeRoute.id === "settings" ? (
        <Settings theme={theme} onSelectTheme={handleSelectTheme} />
      ) : activeRoute.id === "about" ? (
        <About onNavigate={handleNavigate} />
      ) : (
        <ModulePage moduleKey={activeRoute.id} onNavigate={handleNavigate} />
      )}
    </AppShell>
  );
}

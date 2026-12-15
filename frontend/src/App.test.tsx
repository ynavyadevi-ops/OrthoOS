import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App.tsx";
import { MANDATORY_RESEARCH_DISCLAIMER } from "./components/ui.tsx";
import { THEME_STORAGE_KEY } from "./theme.ts";

const VALID_HEALTH_JSON = {
  status: "healthy",
  service: "OrthoOS",
  version: "0.1.0",
  environment: "development",
} as const;

function createJsonHealthResponse(): Response {
  return new Response(JSON.stringify(VALID_HEALTH_JSON), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("OrthoOS application shell and Clinical Precision foundation", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("renders the Overview dashboard with live Backend API Checking -> Connected states and honest unavailable placeholders", async () => {
    let resolveHealthFetch!: (res: Response) => void;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveHealthFetch = resolve;
        }),
    );

    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Research overview" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Precision meets discovery.")).toBeInTheDocument();
    expect(screen.getByText(MANDATORY_RESEARCH_DISCLAIMER)).toBeInTheDocument();

    expect(screen.getAllByText("—")).toHaveLength(4);
    expect(screen.getAllByText("Not available")).toHaveLength(4);
    expect(screen.getByText("Cloud model evaluations have not started.")).toBeInTheDocument();

    expect(screen.getByText("Checking")).toBeInTheDocument();
    const checkingButton = screen.getByRole("button", { name: "Checking…" });
    expect(checkingButton).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8000/api/v1/health");

    resolveHealthFetch(createJsonHealthResponse());

    const availabilityHeading = screen.getByRole("heading", {
      level: 2,
      name: "System availability",
    });
    const availabilitySection = availabilityHeading.closest("section");
    expect(availabilitySection).not.toBeNull();
    const scoped = within(availabilitySection!);

    await waitFor(() => {
      expect(scoped.getByText("Connected")).toBeInTheDocument();
    });
    expect(scoped.getByText("Last check successful.")).toBeInTheDocument();
    expect(scoped.getByText("OrthoOS")).toBeInTheDocument();
    expect(scoped.getByText("0.1.0")).toBeInTheDocument();
    expect(scoped.getByText("development")).toBeInTheDocument();
    expect(
      scoped.getByText(
        "API HTTP liveness only — does not verify database, cloud AI or clinical readiness.",
      ),
    ).toBeInTheDocument();
    expect(scoped.getByRole("button", { name: "Refresh" })).toBeEnabled();
  });

  it("handles Backend API network failure with Retry recovery and manual Refresh", async () => {
    const user = userEvent.setup();
    let resolveRefresh!: (res: Response) => void;

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(createJsonHealthResponse())
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveRefresh = resolve;
          }),
      );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Unavailable")).toBeInTheDocument();
    });
    expect(screen.getByText("Unable to reach the backend API.")).toBeInTheDocument();

    const retryButton = screen.getByRole("button", { name: "Retry" });
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText("Connected")).toBeInTheDocument();
    });

    const refreshButton = screen.getByRole("button", { name: "Refresh" });
    await user.click(refreshButton);
    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checking…" })).toBeDisabled();

    resolveRefresh(createJsonHealthResponse());
    await waitFor(() => {
      expect(screen.getByText("Connected")).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it("displays safe unexpected-response error messaging when API payload violates contract", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ unexpected: "raw-server-detail" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Check failed")).toBeInTheDocument();
    });
    expect(screen.getByText("The API returned an unexpected response.")).toBeInTheDocument();
    expect(screen.queryByText(/raw-server-detail/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
  });

  it("displays safe HTTP error state without raw body leakage on HTTP 503", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("INTERNAL_DB_SENSITIVE_STACK_TRACE", {
        status: 503,
        headers: { "Content-Type": "text/plain" },
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Check failed")).toBeInTheDocument();
    });
    expect(screen.getByText("The API check returned an error.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
    expect(screen.queryByText(/INTERNAL_DB_SENSITIVE_STACK_TRACE/i)).not.toBeInTheDocument();
  });

  it("displays safe Unavailable timeout state without stale connected metadata after timeout", async () => {
    vi.useFakeTimers();

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(createJsonHealthResponse())
      .mockImplementationOnce((_input, init) => {
        const signal = init?.signal;
        return new Promise<Response>((_resolve, reject) => {
          signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        });
      });

    window.history.replaceState({}, "", "/");
    render(<App />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByText("Connected")).toBeInTheDocument();
    expect(screen.getByText("Last check successful.")).toBeInTheDocument();

    const refreshButton = screen.getByRole("button", { name: "Refresh" });
    fireEvent.click(refreshButton);

    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(screen.queryByText("Last check successful.")).not.toBeInTheDocument();
    expect(screen.queryByText("0.1.0")).not.toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(screen.getByText("The API did not respond in time.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
    expect(screen.queryByText("Last check successful.")).not.toBeInTheDocument();
    expect(screen.queryByText("0.1.0")).not.toBeInTheDocument();
  });

  it("displays safe configuration failure without calling fetch or leaking credentials on invalid VITE_API_BASE_URL", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://synthetic-user:synthetic-secret@invalid.example:9000");
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    window.history.replaceState({}, "", "/");
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Check failed")).toBeInTheDocument();
    });
    expect(screen.getByText("API configuration is invalid.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.queryByText(/synthetic-user/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/synthetic-secret/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/invalid\.example/i)).not.toBeInTheDocument();
  });

  it("aborts pending health check on route departure and makes zero health requests when unrelated routes render directly", async () => {
    const user = userEvent.setup();
    let capturedSignal: AbortSignal | undefined;

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementationOnce((_input, init) => {
      capturedSignal = init?.signal ?? undefined;
      return new Promise<Response>(() => {});
    });

    const first = render(<App />);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(capturedSignal?.aborted).toBe(false);

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    await user.click(within(primaryNav).getByRole("link", { name: "OrthoPlan" }));
    expect(capturedSignal?.aborted).toBe(true);
    expect(screen.getByRole("heading", { level: 1, name: "OrthoPlan" })).toBeInTheDocument();
    first.unmount();

    fetchSpy.mockClear();
    for (const routePath of ["/plan", "/atlas", "/evidence", "/analytics", "/settings", "/about"]) {
      window.history.replaceState({}, "", routePath);
      const rendered = render(<App />);
      expect(fetchSpy).not.toHaveBeenCalled();
      rendered.unmount();
    }
  });

  it("navigates across all seven static routes, updates aria-current and titles, handles popstate, and preserves modified clicks", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(createJsonHealthResponse()),
    );
    const user = userEvent.setup();
    render(<App />);

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    expect(within(primaryNav).getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const routeChecks = [
      { linkName: "OrthoPlan", path: "/plan", heading: "OrthoPlan", title: "OrthoPlan — OrthoOS" },
      {
        linkName: "OrthoAtlas",
        path: "/atlas",
        heading: "OrthoAtlas",
        title: "OrthoAtlas — OrthoOS",
      },
      {
        linkName: "OrthoEvidence",
        path: "/evidence",
        heading: "OrthoEvidence",
        title: "OrthoEvidence — OrthoOS",
      },
      {
        linkName: "OrthoAnalytics",
        path: "/analytics",
        heading: "OrthoAnalytics",
        title: "OrthoAnalytics — OrthoOS",
      },
      {
        linkName: "Settings",
        path: "/settings",
        heading: "Appearance settings",
        title: "Settings — OrthoOS",
      },
      { linkName: "About", path: "/about", heading: "About OrthoOS", title: "About — OrthoOS" },
    ] as const;

    for (const item of routeChecks) {
      await user.click(within(primaryNav).getByRole("link", { name: item.linkName }));
      expect(window.location.pathname).toBe(item.path);
      expect(document.title).toBe(item.title);
      const heading = screen.getByRole("heading", { level: 1, name: item.heading });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveFocus();
      expect(within(primaryNav).getByRole("link", { name: item.linkName })).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(screen.getByText(MANDATORY_RESEARCH_DISCLAIMER)).toBeInTheDocument();
    }

    // About must explicitly deny clinical validation/regulatory claims
    expect(screen.getByText(/not a clinically validated medical device/i)).toBeInTheDocument();

    // Modified click (Ctrl+click) should not trigger client navigation intercept
    const planLink = within(primaryNav).getByRole("link", { name: "OrthoPlan" });
    fireEvent.click(planLink, { ctrlKey: true, button: 0 });
    expect(window.location.pathname).toBe("/about");

    // Browser history popstate updates active route
    window.history.pushState({}, "", "/plan");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(screen.getByRole("heading", { level: 1, name: "OrthoPlan" })).toBeInTheDocument();
    expect(document.title).toBe("OrthoPlan — OrthoOS");
  });

  it("supports direct route entry and renders an accessible 404 page with disclaimer and return link", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(createJsonHealthResponse()),
    );
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/unknown/module");
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByText("/unknown/module")).toBeInTheDocument();
    expect(screen.getByText(MANDATORY_RESEARCH_DISCLAIMER)).toBeInTheDocument();
    expect(document.title).toBe("Page Not Found — OrthoOS");

    await user.click(screen.getByRole("link", { name: /return to research overview/i }));
    expect(window.location.pathname).toBe("/");
    expect(
      screen.getByRole("heading", { level: 1, name: "Research overview" }),
    ).toBeInTheDocument();
  });

  it("defaults to light theme, synchronizes header and Settings controls, and persists across remount", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/settings");
    const firstRender = render(<App />);

    const shell = screen.getByTestId("orthoos-shell");
    const headerToggle = screen.getByRole("button", { name: /appearance mode:/i });
    const darkOption = screen.getByRole("button", { name: /dark appearance/i });
    const lightOption = screen.getByRole("button", { name: /light appearance/i });

    expect(shell).toHaveAttribute("data-theme", "light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(headerToggle).toHaveAttribute("aria-pressed", "false");
    expect(lightOption).toHaveAttribute("aria-pressed", "true");
    expect(darkOption).toHaveAttribute("aria-pressed", "false");

    await user.click(darkOption);
    expect(shell).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(headerToggle).toHaveAttribute("aria-pressed", "true");
    expect(darkOption).toHaveAttribute("aria-pressed", "true");

    firstRender.unmount();

    // Remount reads persisted dark preference
    render(<App />);
    expect(screen.getByTestId("orthoos-shell")).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    // Keyboard activation toggles back to light via header control
    const remountToggle = screen.getByRole("button", { name: /appearance mode:/i });
    remountToggle.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByTestId("orthoos-shell")).toHaveAttribute("data-theme", "light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("falls back safely to light when localStorage contains invalid data or throws SecurityError", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(THEME_STORAGE_KEY, "high-contrast-invalid");
    const first = render(<App />);
    expect(screen.getByTestId("orthoos-shell")).toHaveAttribute("data-theme", "light");
    first.unmount();

    const getItemSpy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Storage disabled", "SecurityError");
    });
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage disabled", "SecurityError");
    });

    render(<App />);
    expect(screen.getByTestId("orthoos-shell")).toHaveAttribute("data-theme", "light");

    await user.click(screen.getByRole("button", { name: /appearance mode:/i }));
    expect(screen.getByTestId("orthoos-shell")).toHaveAttribute("data-theme", "dark");

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });

  it("opens, selects from, and dismisses the compact More navigation menu via Escape with focus restoration", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(createJsonHealthResponse()),
    );
    const user = userEvent.setup();
    render(<App />);

    const compactNav = screen.getByRole("navigation", { name: "Compact bottom navigation" });
    const homeLink = within(compactNav).getByRole("link", { name: "Home" });
    expect(homeLink).toHaveAttribute("aria-current", "page");
    expect(homeLink).toHaveClass("text-nav-active", "border-nav-active");

    const moreButton = screen.getByRole("button", { name: "More navigation sections" });
    expect(moreButton).toHaveAttribute("aria-expanded", "false");

    await user.click(moreButton);
    expect(moreButton).toHaveAttribute("aria-expanded", "true");
    const moreRegion = screen.getByRole("region", { name: "More navigation routes" });
    expect(within(moreRegion).getByRole("link", { name: "OrthoAnalytics" })).toBeInTheDocument();
    expect(within(moreRegion).getByRole("link", { name: "Settings" })).toBeInTheDocument();
    expect(within(moreRegion).getByRole("link", { name: "About" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(moreButton).toHaveAttribute("aria-expanded", "false");
    expect(moreButton).toHaveFocus();
    expect(
      screen.queryByRole("region", { name: "More navigation routes" }),
    ).not.toBeInTheDocument();

    await user.click(moreButton);
    await user.click(
      within(screen.getByRole("region", { name: "More navigation routes" })).getByRole("link", {
        name: "OrthoAnalytics",
      }),
    );
    expect(window.location.pathname).toBe("/analytics");
    expect(moreButton).toHaveAttribute("aria-expanded", "false");
    expect(moreButton).toHaveClass("text-nav-active", "border-nav-active");
    expect(homeLink).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 1, name: "OrthoAnalytics" })).toBeInTheDocument();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  DEFAULT_API_BASE_URL,
  DEFAULT_REQUEST_TIMEOUT_MS,
  resolveApiBaseUrl,
  resolveApiConfig,
  resolveTimeoutMs,
} from "./config.ts";

describe("API configuration and shared error contract", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("defaults to http://127.0.0.1:8000 when VITE_API_BASE_URL is undefined and accepts both approved URL forms", () => {
    vi.stubEnv("VITE_API_BASE_URL", undefined as unknown as string);
    expect(resolveApiBaseUrl()).toBe(DEFAULT_API_BASE_URL);
    expect(resolveApiBaseUrl("http://127.0.0.1:8000")).toBe(DEFAULT_API_BASE_URL);
    expect(resolveApiBaseUrl("http://127.0.0.1:8000/")).toBe(DEFAULT_API_BASE_URL);

    vi.stubEnv("VITE_API_BASE_URL", "http://127.0.0.1:8000/");
    expect(resolveApiConfig()).toEqual({
      baseUrl: DEFAULT_API_BASE_URL,
      timeoutMs: DEFAULT_REQUEST_TIMEOUT_MS,
    });
  });

  it.each([
    "",
    "   ",
    " http://127.0.0.1:8000",
    "http://127.0.0.1:8000 ",
    "not-a-url",
    "HTTP://127.0.0.1:8000",
    "http://localhost:8000",
    "https://127.0.0.1:8000",
    "https://example.com",
    "http://127.0.0.1:8001",
    "http://127.0.0.1",
    "http://0x7f000001:8000",
    "http://2130706433:8000",
    "http://[::1]:8000",
    "http://127.1:8000",
    "http://127%2e0%2e0%2e1:8000",
    "http://user:pass@127.0.0.1:8000",
    "http://@127.0.0.1:8000",
    "http://127.0.0.1:8000/api",
    "http://127.0.0.1:8000//",
    "http://127.0.0.1:8000?a=1",
    "http://127.0.0.1:8000#frag",
  ])("rejects unsafe, malformed, or alternate base URL %j before network calls", (badUrl) => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    let captured: unknown;
    try {
      resolveApiBaseUrl(badUrl);
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(ApiError);
    expect(captured).toMatchObject({ code: "configuration" });
    expect((captured as ApiError).message).not.toContain("user:pass");
    expect(fetchSpy).not.toHaveBeenCalled();

    vi.stubEnv("VITE_API_BASE_URL", badUrl);
    expect(() => resolveApiConfig()).toThrowError(ApiError);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("validates timeoutMs overrides cleanly across valid and invalid inputs", () => {
    expect(resolveTimeoutMs()).toBe(DEFAULT_REQUEST_TIMEOUT_MS);
    expect(resolveTimeoutMs(1)).toBe(1);
    expect(resolveTimeoutMs(30000)).toBe(30000);

    for (const badTimeout of [0, -1, 30001, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "5000"]) {
      let captured: unknown;
      try {
        resolveTimeoutMs(badTimeout);
      } catch (err) {
        captured = err;
      }
      expect(captured).toBeInstanceOf(ApiError);
      expect(captured).toMatchObject({ code: "configuration" });
    }
  });
});

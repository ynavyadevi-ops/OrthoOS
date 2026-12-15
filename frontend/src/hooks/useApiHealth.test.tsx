import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/config.ts";
import type { FetchApiHealthOptions, HealthStatus } from "../api/health.ts";
import { useApiHealth } from "./useApiHealth.ts";

const mockFetchApiHealth = vi.fn<(options?: FetchApiHealthOptions) => Promise<HealthStatus>>();

vi.mock("../api/health.ts", () => ({
  fetchApiHealth: (options?: FetchApiHealthOptions) => mockFetchApiHealth(options),
}));

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
}

function createDeferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const VALID_HEALTH: HealthStatus = {
  status: "healthy",
  service: "OrthoOS",
  version: "0.1.0",
  environment: "development",
  checkedAs: "api_liveness",
};

describe("useApiHealth lifecycle hook", () => {
  afterEach(() => {
    mockFetchApiHealth.mockReset();
    vi.restoreAllMocks();
  });

  it("starts in checking state and settles to connected on validated health payload", async () => {
    const deferred = createDeferred<HealthStatus>();
    mockFetchApiHealth.mockReturnValueOnce(deferred.promise);

    const { result } = renderHook(() => useApiHealth());

    expect(result.current.state).toEqual({ status: "checking" });
    expect(result.current.isChecking).toBe(true);
    expect(mockFetchApiHealth).toHaveBeenCalledTimes(1);

    await act(async () => {
      deferred.resolve(VALID_HEALTH);
      await deferred.promise;
    });

    expect(result.current.state).toEqual({ status: "connected", health: VALID_HEALTH });
    expect(result.current.isChecking).toBe(false);
  });

  it.each([
    {
      code: "network" as const,
      err: new ApiError("network", "Raw internal network trace"),
      expectedMessage: "Unable to reach the backend API.",
    },
    {
      code: "timeout" as const,
      err: new ApiError("timeout", "Request timed out after 5000ms."),
      expectedMessage: "The API did not respond in time.",
    },
  ])("maps $code failure to safe unavailable state", async ({ code, err, expectedMessage }) => {
    mockFetchApiHealth.mockRejectedValueOnce(err);

    const { result } = renderHook(() => useApiHealth());

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);
    });

    expect(result.current.state).toEqual({
      status: "unavailable",
      reason: code,
      message: expectedMessage,
    });
  });

  it.each([
    {
      code: "configuration" as const,
      err: new ApiError("configuration", "Unsafe base URL http://secret:pw@host"),
      expected: {
        status: "error",
        code: "configuration",
        message: "API configuration is invalid.",
      },
    },
    {
      code: "http" as const,
      err: new ApiError("http", "HTTP 503 trace", { status: 503 }),
      expected: {
        status: "error",
        code: "http",
        httpStatus: 503,
        message: "The API check returned an error.",
      },
    },
    {
      code: "invalid_response" as const,
      err: new ApiError("invalid_response", "Unexpected payload"),
      expected: {
        status: "error",
        code: "invalid_response",
        message: "The API returned an unexpected response.",
      },
    },
    {
      code: "unexpected" as const,
      err: new Error("Sensitive runtime failure details"),
      expected: {
        status: "error",
        code: "unexpected",
        message: "Unable to complete the API check.",
      },
    },
  ])("maps $code error to safe non-leaking error state", async ({ err, expected }) => {
    mockFetchApiHealth.mockRejectedValueOnce(err);

    const { result } = renderHook(() => useApiHealth());

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);
    });

    expect(result.current.state).toEqual(expected);
  });

  it("supports manual Retry after failure and Refresh after success (clearing previous connected state)", async () => {
    const firstRetryDeferred = createDeferred<HealthStatus>();
    const refreshDeferred = createDeferred<HealthStatus>();

    mockFetchApiHealth
      .mockRejectedValueOnce(new ApiError("network", "Down"))
      .mockReturnValueOnce(firstRetryDeferred.promise)
      .mockReturnValueOnce(refreshDeferred.promise);

    const { result } = renderHook(() => useApiHealth());

    await waitFor(() => {
      expect(result.current.state.status).toBe("unavailable");
    });

    act(() => {
      result.current.refresh();
    });
    expect(result.current.state).toEqual({ status: "checking" });
    expect(result.current.isChecking).toBe(true);

    await act(async () => {
      firstRetryDeferred.resolve(VALID_HEALTH);
      await firstRetryDeferred.promise;
    });
    expect(result.current.state).toEqual({ status: "connected", health: VALID_HEALTH });

    act(() => {
      result.current.refresh();
    });
    expect(result.current.state).toEqual({ status: "checking" });
    expect(result.current.isChecking).toBe(true);

    const updatedHealth: HealthStatus = { ...VALID_HEALTH, version: "0.1.0" };
    await act(async () => {
      refreshDeferred.resolve(updatedHealth);
      await refreshDeferred.promise;
    });
    expect(result.current.state).toEqual({ status: "connected", health: updatedHealth });
    expect(mockFetchApiHealth).toHaveBeenCalledTimes(3);
  });

  it("prevents duplicate requests synchronously while a check is already pending", async () => {
    const deferred = createDeferred<HealthStatus>();
    mockFetchApiHealth.mockReturnValueOnce(deferred.promise);

    const { result } = renderHook(() => useApiHealth());

    act(() => {
      result.current.refresh();
      result.current.refresh();
      result.current.refresh();
    });

    expect(mockFetchApiHealth).toHaveBeenCalledTimes(1);

    await act(async () => {
      deferred.resolve(VALID_HEALTH);
      await deferred.promise;
    });
  });

  it("aborts in-flight request on unmount and ignores stale success and stale failure results", async () => {
    let seenSignal1: AbortSignal | undefined;
    const deferred1 = createDeferred<HealthStatus>();
    mockFetchApiHealth.mockImplementationOnce((options) => {
      seenSignal1 = options?.signal;
      return deferred1.promise;
    });

    const first = renderHook(() => useApiHealth());
    expect(seenSignal1?.aborted).toBe(false);

    first.unmount();
    expect(seenSignal1?.aborted).toBe(true);

    // Late resolution and late rejection on unmounted instance must not throw or warn
    await act(async () => {
      deferred1.resolve(VALID_HEALTH);
      await deferred1.promise;
    });

    let seenSignal2: AbortSignal | undefined;
    const deferred2 = createDeferred<HealthStatus>();
    mockFetchApiHealth.mockImplementationOnce((options) => {
      seenSignal2 = options?.signal;
      return deferred2.promise;
    });

    const second = renderHook(() => useApiHealth());
    second.unmount();
    expect(seenSignal2?.aborted).toBe(true);

    await act(async () => {
      deferred2.reject(new ApiError("network", "Late stale rejection"));
      await deferred2.promise.catch(() => undefined);
    });
  });

  it("works cleanly under React StrictMode and prevents obsolete finally blocks from clearing newer request locks", async () => {
    const deferred1 = createDeferred<HealthStatus>();
    const deferred2 = createDeferred<HealthStatus>();
    const signals: Array<AbortSignal | undefined> = [];

    mockFetchApiHealth
      .mockImplementationOnce((options) => {
        signals.push(options?.signal);
        return deferred1.promise;
      })
      .mockImplementationOnce((options) => {
        signals.push(options?.signal);
        return deferred2.promise;
      });

    const { result } = renderHook(() => useApiHealth(), { reactStrictMode: true });

    expect(mockFetchApiHealth).toHaveBeenCalledTimes(2);
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);

    // Obsolete request #1 settles AFTER request #2 is already in flight
    await act(async () => {
      deferred1.reject(new ApiError("cancelled", "Cleanup #1 cancelled"));
      await deferred1.promise.catch(() => undefined);
    });

    // Request #1's finally must NOT clear request #2's active-controller lock
    act(() => {
      result.current.refresh();
    });
    expect(mockFetchApiHealth).toHaveBeenCalledTimes(2);
    expect(result.current.state).toEqual({ status: "checking" });

    // Resolve request #2 -> connected
    await act(async () => {
      deferred2.resolve(VALID_HEALTH);
      await deferred2.promise;
    });

    expect(result.current.state).toEqual({ status: "connected", health: VALID_HEALTH });
    expect(result.current.isChecking).toBe(false);
  });

  it("settles unexpected non-aborted active cancellations into a retryable error instead of hanging on Checking", async () => {
    let seenSignal: AbortSignal | undefined;
    mockFetchApiHealth
      .mockImplementationOnce((options) => {
        seenSignal = options?.signal;
        return Promise.reject(new ApiError("cancelled", "External cancellation"));
      })
      .mockResolvedValueOnce(VALID_HEALTH);

    const { result } = renderHook(() => useApiHealth());

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);
    });

    expect(seenSignal?.aborted).toBe(false);
    expect(result.current.state).toEqual({
      status: "error",
      code: "unexpected",
      message: "Unable to complete the API check.",
    });

    await act(async () => {
      result.current.refresh();
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: "connected", health: VALID_HEALTH });
    });
    expect(mockFetchApiHealth).toHaveBeenCalledTimes(2);
  });
});

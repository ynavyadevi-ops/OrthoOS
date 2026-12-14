import { afterEach, describe, expect, it, vi } from "vitest";
import { HEALTH_ENDPOINT_PATH, requestGetJson } from "./client.ts";
import { ApiError } from "./config.ts";

function createAbortAwareHangingFetch(onAbort?: () => void) {
  return vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      const signal = init?.signal;
      if (signal?.aborted) {
        onAbort?.();
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      signal?.addEventListener(
        "abort",
        () => {
          onAbort?.();
          reject(new DOMException("Aborted", "AbortError"));
        },
        { once: true },
      );
    });
  });
}

describe("HTTP API transport client", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("dispatches GET /api/v1/health with strict request options and cleans up timers/listeners", async () => {
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");
    const callerController = new AbortController();
    const removeListenerSpy = vi.spyOn(callerController.signal, "removeEventListener");

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "healthy" }), {
        status: 200,
        headers: { "Content-Type": "Application/JSON; charset=utf-8" },
      }),
    );

    const data = await requestGetJson(HEALTH_ENDPOINT_PATH, {
      signal: callerController.signal,
      timeoutMs: 2500,
    });

    expect(data).toEqual({ status: "healthy" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    const [calledUrl, calledInit] = fetchSpy.mock.calls[0];
    expect(calledUrl).toBe("http://127.0.0.1:8000/api/v1/health");
    expect(calledInit).toMatchObject({
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
    });
    expect(calledInit?.signal).toBeInstanceOf(AbortSignal);
    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
    expect(removeListenerSpy).toHaveBeenCalledWith("abort", expect.any(Function));
  });

  it.each([
    "/health",
    "/api/v1/other",
    "/api/v1/health?x=1",
    "http://127.0.0.1:8000/api/v1/health",
    "https://evil.example/api/v1/health",
    "//evil.example/api/v1/health",
  ])("rejects unauthorized endpoint path %j before invoking fetch", async (badPath) => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(requestGetJson(badPath)).rejects.toMatchObject({
      code: "configuration",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("maps HTTP errors and unexpected 2xx status codes without retries or raw body leakage", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response("SECRET_SERVER_STACK_TRACE", {
          status: 503,
          headers: { "Content-Type": "text/plain" },
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    let httpErr: unknown;
    try {
      await requestGetJson(HEALTH_ENDPOINT_PATH);
    } catch (err) {
      httpErr = err;
    }
    expect(httpErr).toBeInstanceOf(ApiError);
    expect(httpErr).toMatchObject({ code: "http", status: 503 });
    expect((httpErr as ApiError).message).not.toContain("SECRET_SERVER_STACK_TRACE");
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await expect(requestGetJson(HEALTH_ENDPOINT_PATH)).rejects.toMatchObject({
      code: "invalid_response",
      status: 204,
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it.each([
    null,
    "text/plain",
    "text/html; charset=utf-8",
    "application/jsonp",
    "application/json;",
  ])("rejects missing or non-JSON content-type %j", async (contentType) => {
    const headers = new Headers();
    if (contentType !== null) {
      headers.set("content-type", contentType);
    }
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200, headers }),
    );

    await expect(requestGetJson(HEALTH_ENDPOINT_PATH)).rejects.toMatchObject({
      code: "invalid_response",
    });
  });

  it("normalizes malformed JSON, opaque fetch network failures, and body stream failures", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    fetchSpy.mockResolvedValueOnce(
      new Response("{malformed-json", {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    let jsonErr: unknown;
    try {
      await requestGetJson(HEALTH_ENDPOINT_PATH);
    } catch (err) {
      jsonErr = err;
    }
    expect(jsonErr).toMatchObject({ code: "invalid_response" });
    expect((jsonErr as ApiError).message).not.toContain("malformed-json");

    fetchSpy.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    let netErr: unknown;
    try {
      await requestGetJson(HEALTH_ENDPOINT_PATH);
    } catch (err) {
      netErr = err;
    }
    expect(netErr).toMatchObject({ code: "network" });
    expect((netErr as ApiError).message).not.toContain("CORS");

    const streamFailResponse = {
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      text: vi.fn().mockRejectedValueOnce(new TypeError("Stream interrupted")),
    } as unknown as Response;
    fetchSpy.mockResolvedValueOnce(streamFailResponse);

    await expect(requestGetJson(HEALTH_ENDPOINT_PATH)).rejects.toMatchObject({
      code: "network",
    });
  });

  it("handles already-aborted caller signal without calling fetch or starting timers", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout");
    const controller = new AbortController();
    controller.abort();

    await expect(
      requestGetJson(HEALTH_ENDPOINT_PATH, { signal: controller.signal }),
    ).rejects.toMatchObject({ code: "cancelled" });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(setTimeoutSpy).not.toHaveBeenCalled();
  });

  it("enforces timeout before headers and cleans up timers/listeners", async () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");
    const callerController = new AbortController();
    const removeListenerSpy = vi.spyOn(callerController.signal, "removeEventListener");

    vi.spyOn(globalThis, "fetch").mockImplementationOnce(createAbortAwareHangingFetch());

    const pending = requestGetJson(HEALTH_ENDPOINT_PATH, {
      signal: callerController.signal,
      timeoutMs: 1200,
    });
    const assertion = expect(pending).rejects.toMatchObject({ code: "timeout" });

    await vi.advanceTimersByTimeAsync(1200);
    await assertion;

    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
    expect(removeListenerSpy).toHaveBeenCalledWith("abort", expect.any(Function));
  });

  it("enforces timeout during asynchronous body consumption", async () => {
    vi.useFakeTimers();
    let capturedSignal: AbortSignal | null | undefined;

    vi.spyOn(globalThis, "fetch").mockImplementationOnce((_url, init) => {
      capturedSignal = init?.signal;
      const bodyHangingResponse = {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        text: () =>
          new Promise<string>((_resolve, reject) => {
            capturedSignal?.addEventListener(
              "abort",
              () => reject(new DOMException("Aborted", "AbortError")),
              { once: true },
            );
          }),
      } as unknown as Response;
      return Promise.resolve(bodyHangingResponse);
    });

    const pending = requestGetJson(HEALTH_ENDPOINT_PATH, { timeoutMs: 800 });
    const assertion = expect(pending).rejects.toMatchObject({ code: "timeout" });

    await vi.advanceTimersByTimeAsync(800);
    await assertion;
  });

  it("supports caller cancellation during fetch and during body consumption, and preserves first abort cause", async () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

    // 1) Caller cancels during fetch before timeout
    const controller1 = new AbortController();
    vi.spyOn(globalThis, "fetch").mockImplementationOnce(createAbortAwareHangingFetch());
    const p1 = requestGetJson(HEALTH_ENDPOINT_PATH, {
      signal: controller1.signal,
      timeoutMs: 5000,
    });
    const a1 = expect(p1).rejects.toMatchObject({ code: "cancelled" });
    controller1.abort();
    await vi.advanceTimersByTimeAsync(5000);
    await a1;

    // 2) Caller cancels during body consumption
    const controller2 = new AbortController();
    vi.spyOn(globalThis, "fetch").mockImplementationOnce((_url, init) => {
      const reqSignal = init?.signal;
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        text: () =>
          new Promise<string>((_resolve, reject) => {
            reqSignal?.addEventListener(
              "abort",
              () => reject(new DOMException("Aborted", "AbortError")),
              { once: true },
            );
          }),
      } as unknown as Response);
    });
    const p2 = requestGetJson(HEALTH_ENDPOINT_PATH, {
      signal: controller2.signal,
      timeoutMs: 5000,
    });
    const a2 = expect(p2).rejects.toMatchObject({ code: "cancelled" });
    await Promise.resolve();
    controller2.abort();
    await a2;

    // 3) Non-aborted async body rejection maps cleanly to network
    const controller3 = new AbortController();
    let seenSignal: AbortSignal | null | undefined;
    vi.spyOn(globalThis, "fetch").mockImplementationOnce((_url, init) => {
      seenSignal = init?.signal;
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        text: () => Promise.reject(new DOMException("Late error", "AbortError")),
      } as unknown as Response);
    });
    const p3 = requestGetJson(HEALTH_ENDPOINT_PATH, {
      signal: controller3.signal,
      timeoutMs: 300,
    });
    // Wait until fetch triggers timeout path or simulate timeout racing ahead
    await expect(p3).rejects.toMatchObject({ code: "network" });
    expect(seenSignal).toBeDefined();

    // Exact race: timeout triggers first on hanging fetch, caller aborts after timer elapsed
    const controller4 = new AbortController();
    vi.spyOn(globalThis, "fetch").mockImplementationOnce(createAbortAwareHangingFetch());
    const p4 = requestGetJson(HEALTH_ENDPOINT_PATH, {
      signal: controller4.signal,
      timeoutMs: 400,
    });
    const a4 = expect(p4).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(400);
    controller4.abort();
    await a4;

    expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThanOrEqual(4);
  });
});

import { ApiError, resolveApiConfig } from "./config.ts";

export const HEALTH_ENDPOINT_PATH = "/api/v1/health" as const;

const ALLOWED_GET_ENDPOINTS: ReadonlySet<string> = new Set([HEALTH_ENDPOINT_PATH]);

export interface RequestGetOptions {
  signal?: AbortSignal;
  baseUrl?: string;
  timeoutMs?: number;
}

function assertAllowedEndpointPath(path: string): void {
  if (typeof path !== "string" || !ALLOWED_GET_ENDPOINTS.has(path)) {
    throw new ApiError(
      "configuration",
      "Endpoint path is restricted to approved internal API routes.",
    );
  }
}

function isJsonMediaType(contentTypeHeader: string | null): boolean {
  if (contentTypeHeader === null) {
    return false;
  }

  const semicolonIndex = contentTypeHeader.indexOf(";");
  const mediaType = (
    semicolonIndex === -1 ? contentTypeHeader : contentTypeHeader.slice(0, semicolonIndex)
  )
    .trim()
    .toLowerCase();

  if (mediaType !== "application/json") {
    return false;
  }

  if (semicolonIndex !== -1 && contentTypeHeader.slice(semicolonIndex + 1).trim() === "") {
    return false;
  }

  return true;
}

export async function requestGetJson(path: string, options?: RequestGetOptions): Promise<unknown> {
  assertAllowedEndpointPath(path);
  const { baseUrl, timeoutMs } = resolveApiConfig({
    baseUrl: options?.baseUrl,
    timeoutMs: options?.timeoutMs,
  });

  const callerSignal = options?.signal;
  if (callerSignal?.aborted) {
    throw new ApiError("cancelled", "Request was cancelled before dispatch.");
  }

  const requestUrl = new URL(path, `${baseUrl}/`).toString();
  const controller = new AbortController();
  let abortReason: "timeout" | "cancelled" | null = null;

  const triggerAbort = (reason: "timeout" | "cancelled") => {
    if (abortReason !== null) {
      return;
    }
    abortReason = reason;
    controller.abort();
  };

  const throwIfAborted = () => {
    if (abortReason === "timeout") {
      throw new ApiError("timeout", `Request timed out after ${timeoutMs}ms.`);
    }
    if (abortReason === "cancelled" || controller.signal.aborted || callerSignal?.aborted) {
      throw new ApiError("cancelled", "Request was cancelled by caller.");
    }
  };

  const onCallerAbort = () => {
    triggerAbort("cancelled");
  };

  if (callerSignal) {
    callerSignal.addEventListener("abort", onCallerAbort, { once: true });
  }

  // Note: Cooperative AbortController timers abort pending fetch/body I/O across
  // await boundaries; synchronous CPU work (e.g. JSON.parse) is not preempted mid-call.
  const timeoutId = globalThis.setTimeout(() => {
    triggerAbort("timeout");
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetch(requestUrl, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        credentials: "omit",
        redirect: "error",
        cache: "no-store",
        signal: controller.signal,
      });
    } catch (err) {
      throwIfAborted();
      // Browsers surface both CORS blocks and transport failures as opaque TypeError rejections.
      throw new ApiError("network", "Network request failed.", { cause: err });
    }

    throwIfAborted();

    if (!response.ok) {
      throw new ApiError("http", `Request failed with HTTP status ${response.status}.`, {
        status: response.status,
      });
    }

    if (response.status !== 200) {
      throw new ApiError(
        "invalid_response",
        `Unexpected HTTP success status ${response.status}; expected 200.`,
        { status: response.status },
      );
    }

    if (!isJsonMediaType(response.headers.get("content-type"))) {
      throw new ApiError("invalid_response", "Response content-type must be application/json.");
    }

    if (typeof response.text === "function") {
      let rawBody: string;
      try {
        rawBody = await response.text();
      } catch (err) {
        throwIfAborted();
        throw new ApiError("network", "Network failure while reading response body.", {
          cause: err,
        });
      }

      throwIfAborted();

      try {
        return JSON.parse(rawBody) as unknown;
      } catch (err) {
        throw new ApiError("invalid_response", "Response body is not valid JSON.", { cause: err });
      }
    }

    try {
      const parsed: unknown = await response.json();
      throwIfAborted();
      return parsed;
    } catch (err) {
      throwIfAborted();
      if (err instanceof ApiError) {
        throw err;
      }
      if (err instanceof SyntaxError) {
        throw new ApiError("invalid_response", "Response body is not valid JSON.", { cause: err });
      }
      throw new ApiError("network", "Network failure while reading JSON response.", { cause: err });
    }
  } finally {
    globalThis.clearTimeout(timeoutId);
    if (callerSignal) {
      callerSignal.removeEventListener("abort", onCallerAbort);
    }
  }
}

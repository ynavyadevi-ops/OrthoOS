export const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000" as const;

export const APPROVED_API_BASE_URLS = ["http://127.0.0.1:8000", "http://127.0.0.1:8000/"] as const;

export const DEFAULT_REQUEST_TIMEOUT_MS = 5000;
export const MIN_REQUEST_TIMEOUT_MS = 1;
export const MAX_REQUEST_TIMEOUT_MS = 30000;

export type ApiErrorCode =
  "configuration" | "network" | "timeout" | "cancelled" | "http" | "invalid_response";

export interface ApiErrorOptions {
  status?: number;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;

  constructor(code: ApiErrorCode, message: string, options?: ApiErrorOptions) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "ApiError";
    this.code = code;
    if (options?.status !== undefined) {
      this.status = options.status;
    }
  }
}

export interface ApiConfig {
  baseUrl: string;
  timeoutMs: number;
}

export interface ApiConfigOptions {
  baseUrl?: unknown;
  timeoutMs?: unknown;
}

function readViteApiBaseUrl(): unknown {
  if (typeof import.meta === "undefined") {
    return undefined;
  }
  const env = import.meta.env as Record<string, unknown> | undefined;
  return env ? env.VITE_API_BASE_URL : undefined;
}

export function resolveApiBaseUrl(baseUrlOverride?: unknown): string {
  const raw = baseUrlOverride !== undefined ? baseUrlOverride : readViteApiBaseUrl();

  if (raw === undefined) {
    return DEFAULT_API_BASE_URL;
  }

  if (
    typeof raw !== "string" ||
    (raw !== APPROVED_API_BASE_URLS[0] && raw !== APPROVED_API_BASE_URLS[1])
  ) {
    throw new ApiError(
      "configuration",
      "API base URL must be undefined or exactly http://127.0.0.1:8000.",
    );
  }

  // Defense-in-depth URL verification after exact pre-normalization match.
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch (err) {
    throw new ApiError("configuration", "API base URL failed URL validation.", { cause: err });
  }

  if (
    parsed.protocol !== "http:" ||
    parsed.hostname !== "127.0.0.1" ||
    parsed.port !== "8000" ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.pathname !== "/" ||
    parsed.search !== "" ||
    parsed.hash !== ""
  ) {
    throw new ApiError("configuration", "API base URL violates approved loopback origin policy.");
  }

  return DEFAULT_API_BASE_URL;
}

export function resolveTimeoutMs(timeoutMs?: unknown): number {
  if (timeoutMs === undefined) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  if (
    typeof timeoutMs !== "number" ||
    !Number.isFinite(timeoutMs) ||
    !Number.isInteger(timeoutMs) ||
    timeoutMs < MIN_REQUEST_TIMEOUT_MS ||
    timeoutMs > MAX_REQUEST_TIMEOUT_MS
  ) {
    throw new ApiError(
      "configuration",
      `Request timeoutMs must be an integer between ${MIN_REQUEST_TIMEOUT_MS} and ${MAX_REQUEST_TIMEOUT_MS}ms.`,
    );
  }

  return timeoutMs;
}

export function resolveApiConfig(options?: ApiConfigOptions): ApiConfig {
  return {
    baseUrl: resolveApiBaseUrl(options?.baseUrl),
    timeoutMs: resolveTimeoutMs(options?.timeoutMs),
  };
}

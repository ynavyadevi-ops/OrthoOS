import { HEALTH_ENDPOINT_PATH, requestGetJson } from "./client.ts";
import { ApiError } from "./config.ts";

export interface HealthStatus {
  status: "healthy";
  service: "OrthoOS";
  version: string;
  environment: "development";
  /** Explicitly indicates API liveness only, not database, Cloud AI, or clinical readiness. */
  checkedAs: "api_liveness";
}

export interface FetchApiHealthOptions {
  signal?: AbortSignal;
  baseUrl?: string;
  timeoutMs?: number;
}

const EXPECTED_HEALTH_KEYS = new Set(["status", "service", "version", "environment"]);

function parseHealthPayload(payload: unknown): HealthStatus {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw new ApiError("invalid_response", "Health response payload must be a JSON object.");
  }

  const proto = Object.getPrototypeOf(payload);
  if (proto !== Object.prototype && proto !== null) {
    throw new ApiError("invalid_response", "Health response payload must be a plain JSON object.");
  }

  const keys = Object.keys(payload);
  if (
    keys.length !== EXPECTED_HEALTH_KEYS.size ||
    keys.some((key) => !EXPECTED_HEALTH_KEYS.has(key))
  ) {
    throw new ApiError(
      "invalid_response",
      "Health response payload must contain exact expected fields only.",
    );
  }

  const statusValue = Reflect.get(payload, "status");
  const serviceValue = Reflect.get(payload, "service");
  const versionValue = Reflect.get(payload, "version");
  const environmentValue = Reflect.get(payload, "environment");

  if (statusValue !== "healthy") {
    throw new ApiError("invalid_response", "Health response status must equal 'healthy'.");
  }
  if (serviceValue !== "OrthoOS") {
    throw new ApiError("invalid_response", "Health response service must equal 'OrthoOS'.");
  }
  if (typeof versionValue !== "string" || versionValue.trim().length === 0) {
    throw new ApiError("invalid_response", "Health response version must be a non-empty string.");
  }
  if (environmentValue !== "development") {
    throw new ApiError("invalid_response", "Health response environment must equal 'development'.");
  }

  return {
    status: statusValue,
    service: serviceValue,
    version: versionValue,
    environment: environmentValue,
    checkedAs: "api_liveness",
  };
}

/**
 * Fetch deterministic API liveness metadata from GET /api/v1/health.
 * Confirms backend API HTTP liveness only; does not establish database,
 * remote Cloud AI, or clinical readiness.
 */
export async function fetchApiHealth(options?: FetchApiHealthOptions): Promise<HealthStatus> {
  const payload = await requestGetJson(HEALTH_ENDPOINT_PATH, options);
  return parseHealthPayload(payload);
}

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../api/config.ts";
import { fetchApiHealth, type HealthStatus } from "../api/health.ts";

export type ApiHealthErrorCode = "configuration" | "http" | "invalid_response" | "unexpected";

export type ApiHealthState =
  | { status: "checking" }
  | { status: "connected"; health: HealthStatus }
  | { status: "unavailable"; reason: "network" | "timeout"; message: string }
  | {
      status: "error";
      code: ApiHealthErrorCode;
      message: string;
      httpStatus?: number;
    };

export interface UseApiHealthResult {
  state: ApiHealthState;
  isChecking: boolean;
  refresh: () => void;
}

const SAFE_ERROR_MESSAGES = {
  network: "Unable to reach the backend API.",
  timeout: "The API did not respond in time.",
  configuration: "API configuration is invalid.",
  http: "The API check returned an error.",
  invalid_response: "The API returned an unexpected response.",
  unexpected: "Unable to complete the API check.",
} as const;

function mapUnexpectedFailure(): ApiHealthState {
  return {
    status: "error",
    code: "unexpected",
    message: SAFE_ERROR_MESSAGES.unexpected,
  };
}

function mapFailureToState(err: unknown): ApiHealthState {
  if (!(err instanceof ApiError)) {
    return mapUnexpectedFailure();
  }

  if (err.code === "network" || err.code === "timeout") {
    return {
      status: "unavailable",
      reason: err.code,
      message: SAFE_ERROR_MESSAGES[err.code],
    };
  }

  if (err.code === "http") {
    return {
      status: "error",
      code: "http",
      message: SAFE_ERROR_MESSAGES.http,
      ...(err.status !== undefined ? { httpStatus: err.status } : {}),
    };
  }

  if (err.code === "configuration" || err.code === "invalid_response") {
    return {
      status: "error",
      code: err.code,
      message: SAFE_ERROR_MESSAGES[err.code],
    };
  }

  return mapUnexpectedFailure();
}

/**
 * Manage one-shot GET /api/v1/health liveness checks for the Overview view
 * with AbortController cancellation and monotonic request-identity guards.
 */
export function useApiHealth(): UseApiHealthResult {
  const [state, setState] = useState<ApiHealthState>({ status: "checking" });
  const activeControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(false);

  const runCheck = useCallback(() => {
    if (!isMountedRef.current || activeControllerRef.current !== null) {
      return;
    }

    const controller = new AbortController();
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    activeControllerRef.current = controller;

    setState({ status: "checking" });

    void (async () => {
      try {
        const health = await fetchApiHealth({ signal: controller.signal });
        if (
          !isMountedRef.current ||
          requestIdRef.current !== requestId ||
          controller.signal.aborted
        ) {
          return;
        }
        setState({ status: "connected", health });
      } catch (err) {
        if (!isMountedRef.current || requestIdRef.current !== requestId) {
          return;
        }
        if (err instanceof ApiError && err.code === "cancelled") {
          if (controller.signal.aborted) {
            return;
          }
          // Non-aborted active cancellation must settle into a retryable error instead of hanging on Checking.
          setState(mapUnexpectedFailure());
          return;
        }
        if (controller.signal.aborted) {
          return;
        }
        setState(mapFailureToState(err));
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    })();
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    runCheck();

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
      const pendingController = activeControllerRef.current;
      activeControllerRef.current = null;
      pendingController?.abort();
    };
  }, [runCheck]);

  return {
    state,
    isChecking: state.status === "checking",
    refresh: runCheck,
  };
}

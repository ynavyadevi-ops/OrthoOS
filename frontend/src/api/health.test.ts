import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./config.ts";
import { fetchApiHealth } from "./health.ts";

describe("API health liveness service", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns validated HealthStatus with api_liveness attribution on exact contract payload", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "healthy",
          service: "OrthoOS",
          version: "0.1.0",
          environment: "development",
        }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    const result = await fetchApiHealth();
    expect(result).toEqual({
      status: "healthy",
      service: "OrthoOS",
      version: "0.1.0",
      environment: "development",
      checkedAs: "api_liveness",
    });
  });

  it.each([
    null,
    [],
    "healthy",
    123,
    true,
    {},
    { status: "healthy", service: "OrthoOS", version: "0.1.0" },
    {
      status: "healthy",
      service: "OrthoOS",
      version: "0.1.0",
      environment: "development",
      extraField: "unexpected",
    },
    { status: "ok", service: "OrthoOS", version: "0.1.0", environment: "development" },
    { status: "healthy", service: "Other", version: "0.1.0", environment: "development" },
    { status: "healthy", service: "OrthoOS", version: "", environment: "development" },
    { status: "healthy", service: "OrthoOS", version: "   ", environment: "development" },
    { status: "healthy", service: "OrthoOS", version: 1, environment: "development" },
    { status: "healthy", service: "OrthoOS", version: "0.1.0", environment: "production" },
  ])("rejects invalid or unexpected health payload %j as invalid_response", async (badPayload) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(badPayload), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    await expect(fetchApiHealth()).rejects.toMatchObject({
      code: "invalid_response",
    });
  });

  it("propagates transport ApiError failures unchanged", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new TypeError("Network down"));

    let caught: unknown;
    try {
      await fetchApiHealth();
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ApiError);
    expect(caught).toMatchObject({ code: "network" });
  });
});

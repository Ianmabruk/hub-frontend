import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "@/api/auth";

describe("admin authentication API", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the shared rate-limited login endpoint", async () => {
    const request = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { access_token: "test-token" } }), { status: 200 })
    );
    vi.stubGlobal("fetch", request);

    const credentials = { email: "admin@example.test", password: "test-password" };
    await authApi.adminLogin(credentials);

    expect(request).toHaveBeenCalledWith(
      "/api/v1/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(credentials),
      })
    );
  });
});

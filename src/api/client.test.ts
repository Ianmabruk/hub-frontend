import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveApiBaseUrl } from "@/api/base";
import { ApiError, apiJson, apiJsonPaginated } from "@/api/client";

describe("API response handling", () => {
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

  it("normalizes a configured API prefix and defaults to the same-origin API", () => {
    expect(resolveApiBaseUrl(" https://api.example.com/api/ ")).toBe("https://api.example.com/api");
    expect(resolveApiBaseUrl("api")).toBe("/api");
    expect(resolveApiBaseUrl("api/")).toBe("/api");
    expect(resolveApiBaseUrl()).toBe("/api");
  });

  it("unwraps the Flask success envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: { id: 7 }, message: "Loaded" }), { status: 200 })
      )
    );

    await expect(apiJson<{ id: number }>("/api/v1/example")).resolves.toEqual({ id: 7 });
  });

  it("unwraps paginated data and preserves its page metadata", async () => {
    const page = { items: [{ id: 2 }], page: 1, per_page: 20, total: 1, pages: 1, has_next: false, has_prev: false };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: page }), { status: 200 })));

    await expect(apiJsonPaginated<{ id: number }>("/api/v1/example")).resolves.toEqual(page);
  });

  it("exposes the backend message and status for failed responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "invalid_credentials", message: "Invalid email or password" }), { status: 401 })
      )
    );

    await expect(apiJson("/api/v1/auth/login")).rejects.toMatchObject({
      name: "ApiError",
      message: "Invalid email or password",
      status: 401,
      body: { error: "invalid_credentials" },
    } satisfies Partial<ApiError>);
  });

  it("surfaces refresh network failures without clearing the stored session", async () => {
    const storage = {
      getItem: vi.fn((key: string) => key === "zd_access_token" ? "expired-token" : "refresh-token"),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Expired" }), { status: 401 }))
        .mockRejectedValueOnce(new TypeError("Refresh service is unavailable")),
    );

    await expect(apiJson("/api/v1/example")).rejects.toThrow("Refresh service is unavailable");
    expect(storage.removeItem).not.toHaveBeenCalled();
  });
});

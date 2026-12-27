export async function apiRequest(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> || {}),
  };
  const token = (() => {
    try {
      return localStorage.getItem("zd_access_token");
    } catch {
      return null;
    }
  })();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res = await fetch(input.toString(), { ...init, headers });

  if (res.status === 401 && token) {
    try {
      const refresh = localStorage.getItem("zd_refresh_token");
      if (refresh) {
        const apiBase = (import.meta as ImportMeta & { env: { VITE_API_BASE_URL?: string } }).env.VITE_API_BASE_URL || "/api";
        const rr = await fetch(`${apiBase}/v1/auth/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${refresh}`,
          },
        });
        if (rr.ok) {
          const responseBody = await rr.json();
          const data = responseBody?.data ?? responseBody;
          if (data?.access_token) {
            localStorage.setItem("zd_access_token", data.access_token);
            headers["Authorization"] = `Bearer ${data.access_token}`;
            res = await fetch(input.toString(), { ...init, headers });
          }
        }
      }
    } catch {}
  }
  return res;
}

export async function apiJson<T = unknown>(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<T> {
  const res = await apiRequest(input, init);
  if (res.status === 204) return undefined as T;

  const body = res.ok ? await res.json() : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      body?.message || body?.error || `Request failed (${res.status})`,
      res.status,
      body
    );
  }

  return (body && typeof body === "object" && "data" in body ? body.data : body) as T;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiJsonPaginated<T = unknown>(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<{ items: T[]; page: number; per_page: number; total: number; pages: number; has_next: boolean; has_prev: boolean }> {
  return apiJson(input, init);
}

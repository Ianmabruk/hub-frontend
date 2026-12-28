export function resolveApiBaseUrl(configuredBase?: string): string {
  const base = (configuredBase?.trim() || "/api").replace(/\/+$/, "");
  if (/^https?:\/\//i.test(base) || base.startsWith("/")) return base;
  return `/${base}`;
}

export const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

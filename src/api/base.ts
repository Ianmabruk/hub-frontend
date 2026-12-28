export function resolveApiBaseUrl(configuredBase?: string): string {
  return (configuredBase?.trim() || "/api").replace(/\/+$/, "");
}

export const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

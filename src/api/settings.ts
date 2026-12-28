import { apiJson } from "@/api/client";
import { API_BASE_URL } from "@/api/base";
import type { IntegrationStatus } from "@/types";

const BASE = `${API_BASE_URL}/v1`;

export const settingsApi = {
  public: () => apiJson<Record<string, string>>(`${BASE}/settings/public`),
  adminList: () => apiJson<any[]>(`${BASE}/admin/settings`),
  adminUpdate: (body: Record<string, unknown>) =>
    apiJson(`${BASE}/admin/settings`, { method: "PATCH", body: JSON.stringify(body) }),
};

export const mapsApi = {
  config: () =>
    apiJson<{
      google_maps_enabled: boolean;
      google_maps_browser_api_key: string;
      google_maps_map_id: string;
      offline_svg_available: boolean;
    }>(`${BASE}/maps/config`),
};

export const integrationsApi = {
  status: () => apiJson<IntegrationStatus>(`${BASE}/integrations/status`),
};

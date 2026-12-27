import { apiJson } from "@/api/client";
import type { IntegrationStatus } from "@/types";

const BASE = "/api/v1";

export const settingsApi = {
  public: () => apiJson<Record<string, string>>(`${BASE}/settings/public`),
  adminList: () => apiJson<any[]>(`/api/v1/admin/settings`),
  adminUpdate: (body: Record<string, unknown>) =>
    apiJson(`/api/v1/admin/settings`, { method: "PATCH", body: JSON.stringify(body) }),
};

export const mapsApi = {
  config: () => apiJson<{ google_maps_enabled: boolean; offline_svg_available: boolean }>(`/api/v1/maps/config`),
};

export const integrationsApi = {
  status: () => apiJson<IntegrationStatus>(`/api/v1/integrations/status`),
};

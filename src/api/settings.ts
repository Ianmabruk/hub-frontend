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
  reverseGeocode: (latitude: number, longitude: number) =>
    apiJson<{
      place_id: string;
      display_name: string;
      address: string;
      latitude: number;
      longitude: number;
    }>(`${BASE}/maps/places/reverse`, {
      method: "POST",
      body: JSON.stringify({ latitude, longitude }),
    }),
};

export const integrationsApi = {
  status: () => apiJson<IntegrationStatus>(`${BASE}/integrations/status`),
};

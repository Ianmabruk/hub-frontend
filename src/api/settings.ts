import { ApiError, apiJson, apiRequest } from "@/api/client";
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
      offline_svg_available: boolean;
    }>(`${BASE}/maps/config`),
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
  staticMap: async (locations: {
    pickup?: { latitude: number; longitude: number } | null;
    destination?: { latitude: number; longitude: number } | null;
    routePolyline?: string | null;
  }) => {
    const query = new URLSearchParams();
    if (locations.pickup) {
      query.set("pickup_latitude", String(locations.pickup.latitude));
      query.set("pickup_longitude", String(locations.pickup.longitude));
    }
    if (locations.destination) {
      query.set("destination_latitude", String(locations.destination.latitude));
      query.set("destination_longitude", String(locations.destination.longitude));
    }
    if (locations.routePolyline) query.set("route_polyline", locations.routePolyline);

    const response = await apiRequest(`${BASE}/maps/static?${query.toString()}`);
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new ApiError(body?.message || `Map preview failed (${response.status})`, response.status, body);
    }
    return response.blob();
  },
  staticCityMap: async () => {
    const response = await apiRequest(`${BASE}/maps/static-city`);
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new ApiError(body?.message || `Map preview failed (${response.status})`, response.status, body);
    }
    return response.blob();
  },
};

export const integrationsApi = {
  status: () => apiJson<IntegrationStatus>(`${BASE}/integrations/status`),
};

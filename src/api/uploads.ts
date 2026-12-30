import { ApiError, apiJson, apiRequest } from "@/api/client";
import { API_BASE_URL } from "@/api/base";

const BASE = `${API_BASE_URL}/v1/uploads`;

export const uploadsApi = {
  parcelPhoto: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiJson<{ url: string }>(`${BASE}/parcel-photo`, {
      method: "POST",
      body: form,
    });
  },
  profileImage: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiJson<{ url: string | null }>(`${BASE}/profile-image`, {
      method: "POST",
      body: form,
    });
  },
  driverDocument: (kind: "passport_photo" | "licence_front" | "licence_back" | "vehicle_photo", file: File) => {
    const form = new FormData();
    form.append("kind", kind);
    form.append("file", file);
    return apiJson<{ kind: typeof kind }>(`${BASE}/driver-document`, {
      method: "POST",
      body: form,
    });
  },
  getDriverDocument: async (driverId: number, kind: "passport_photo" | "licence_front" | "licence_back" | "vehicle_photo") => {
    const response = await apiRequest(`${BASE}/driver-document/${driverId}/${kind}`);
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new ApiError(
        body?.message || body?.error || `Document request failed (${response.status})`,
        response.status,
        body,
      );
    }
    return response.blob();
  },
};

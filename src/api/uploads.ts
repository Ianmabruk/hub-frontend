import { apiJson } from "@/api/client";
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
};

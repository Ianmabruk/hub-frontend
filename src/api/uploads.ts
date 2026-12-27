import { apiJson } from "@/api/client";

const BASE = "/api/v1/uploads";

export const uploadsApi = {
  profileImage: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiJson<{ url: string | null }>(`${BASE}/profile-image`, {
      method: "POST",
      body: form,
    });
  },
};

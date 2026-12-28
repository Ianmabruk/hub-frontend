import { apiJson } from "@/api/client";
import { API_BASE_URL } from "@/api/base";
import type { Quest } from "@/types";

const BASE = `${API_BASE_URL}/v1/quests`;

export const questsApi = {
  list: () => apiJson<Quest[]>(`${BASE}`),
  get: (id: number) => apiJson<{ quest: any }>(`${BASE}/${id}`),
  myProgress: () => apiJson<any[]>(`${BASE}/my-progress`),
  join: (id: number) =>
    apiJson<{ quest: any; driver_quest: any }>(`${BASE}/${id}/join`, { method: "POST" }),
};

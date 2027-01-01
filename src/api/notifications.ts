import { API_BASE_URL } from "@/api/base";
import { apiJson, apiJsonPaginated } from "@/api/client";
import type { Notification } from "@/types";

const BASE = `${API_BASE_URL}/v1/notifications`;

export const notificationsApi = {
  list: (perPage = 20) =>
    apiJsonPaginated<Notification>(`${BASE}?per_page=${perPage}`),
  markRead: (id: number) =>
    apiJson(`${BASE}/${id}/read`, { method: "POST" }),
};

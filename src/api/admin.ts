import { apiJson, apiJsonPaginated } from "@/api/client";
import { API_BASE_URL } from "@/api/base";
import type { Driver, ParcelNegotiation, Trip, User } from "@/types";

const BASE = `${API_BASE_URL}/v1/admin`;

export const adminApi = {
  overview: () => apiJson<any>(`${BASE}/overview`),
  drivers: (params?: { status?: string; search?: string; page?: number; per_page?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    if (params?.page) query.set("page", String(params.page));
    if (params?.per_page) query.set("per_page", String(params.per_page));
    const qs = query.toString();
    return apiJsonPaginated<any>(`${BASE}/drivers${qs ? `?${qs}` : ""}`);
  },
  getDriver: (id: number) => apiJson<{ driver: any }>(`${BASE}/drivers/${id}`),
  updateDriver: (id: number, body: Record<string, unknown>) =>
    apiJson<{ driver: any }>(`${BASE}/drivers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  approveDriver: (id: number) =>
    apiJson<{ driver: any }>(`${BASE}/drivers/${id}/approve`, { method: "POST" }),
  rejectDriver: (id: number) =>
    apiJson<{ driver: any }>(`${BASE}/drivers/${id}/reject`, { method: "POST" }),
  suspendDriver: (id: number) =>
    apiJson<{ driver: any }>(`${BASE}/drivers/${id}/suspend`, { method: "POST" }),
  trips: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<any>(`${BASE}/trips?${qs}`);
  },
  parcels: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<{
      order: Trip;
      negotiation: ParcelNegotiation;
      customer: User | null;
      driver: Driver | null;
    }>(`${BASE}/parcels?${qs}`);
  },
  negotiateParcel: (id: number, body: { action: "accept" | "counteroffer" | "reject"; amount_ksh?: number }) =>
    apiJson<{ order: Trip; negotiation: ParcelNegotiation }>(
      `${BASE}/parcels/${id}/negotiations`,
      { method: "POST", body: JSON.stringify(body) },
    ),
  earnings: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<any>(`${BASE}/earnings?${qs}`);
  },
  quests: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<any>(`${BASE}/quests?${qs}`);
  },
  createQuest: (body: Record<string, unknown>) =>
    apiJson<any>(`${BASE}/quests`, { method: "POST", body: JSON.stringify(body) }),
  updateQuest: (id: number, body: Record<string, unknown>) =>
    apiJson<{ quest: any }>(`${BASE}/quests/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteQuest: (id: number) => apiJson(`${BASE}/quests/${id}`, { method: "DELETE" }),
  announcements: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<any>(`${BASE}/announcements?${qs}`);
  },
  createAnnouncement: (body: Record<string, unknown>) =>
    apiJson<any>(`${BASE}/announcements`, { method: "POST", body: JSON.stringify(body) }),
  updateAnnouncement: (id: number, body: Record<string, unknown>) =>
    apiJson<{ announcement: any }>(`${BASE}/announcements/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  users: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<any>(`${BASE}/users?${qs}`);
  },
  createUser: (body: Record<string, unknown>) =>
    apiJson<any>(`${BASE}/users`, { method: "POST", body: JSON.stringify(body) }),
  auditLogs: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<any>(`${BASE}/audit-logs?${qs}`);
  },
};

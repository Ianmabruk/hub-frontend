import { apiJson, apiJsonPaginated } from "@/api/client";
import { API_BASE_URL } from "@/api/base";
import type { Earnings, Trip } from "@/types";

const BASE = `${API_BASE_URL}/v1`;

export const earningsApi = {
  list: (params?: { driver_id?: number; page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Earnings>(`${BASE}/earnings?${qs}`);
  },
  summary: () => apiJson<{
    gross_amount_cents: number;
    deduction_amount_cents: number;
    net_amount_cents: number;
  }>(`${BASE}/earnings/summary`),
  chart: (range?: string) => {
    const qs = range ? `?range=${range}` : "";
    return apiJson<{ range: string; data: { label: string; net_amount_cents: number }[] }>(
      `${BASE}/earnings/chart${qs}`
    );
  },
};

export const tripsApi = {
  list: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Trip>(`${BASE}/trips?${qs}`);
  },
};

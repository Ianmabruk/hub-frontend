import { apiJson, apiJsonPaginated } from "@/api/client";
import type { Earnings, Trip } from "@/types";

export const earningsApi = {
  list: (params?: { driver_id?: number; page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Earnings>(`/api/v1/earnings?${qs}`);
  },
  summary: () => apiJson<{
    gross_amount_cents: number;
    deduction_amount_cents: number;
    net_amount_cents: number;
  }>(`/api/v1/earnings/summary`),
  chart: (range?: string) => {
    const qs = range ? `?range=${range}` : "";
    return apiJson<{ range: string; data: { label: string; net_amount_cents: number }[] }>(
      `/api/v1/earnings/chart${qs}`
    );
  },
};

export const tripsApi = {
  list: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Trip>(`/api/v1/trips?${qs}`);
  },
};

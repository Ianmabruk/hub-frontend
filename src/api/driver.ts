import { apiJson, apiJsonPaginated } from "@/api/client";
import { API_BASE_URL } from "@/api/base";
import type { Driver, Trip, Earnings, DashboardSummary, QuestWithProgress, Notification, Vehicle } from "@/types";
import type { ParcelNegotiation } from "@/types";

const BASE = `${API_BASE_URL}/v1`;

export interface DriverNegotiation {
  id: number;
  trip_id: number;
  status: string;
  current_offer_cents: number | null;
  negotiation: ParcelNegotiation;
  trip: Trip;
}

export const driverApi = {
  vehicles: () =>
    apiJson<{ items: Vehicle[]; page: number; per_page: number; total: number }>(`${BASE}/vehicles?per_page=20`),
  profile: () => apiJson<{ user: any; driver: Driver | null }>(`${BASE}/driver/profile`),
  verification: () => apiJson<{
    verification_status: Driver["verification_status"];
    submitted: boolean;
    can_accept_orders: boolean;
  }>(`${BASE}/driver/verification`),
  submitRegistration: (body: {
    full_name: string;
    phone_number: string;
    age: number;
    vehicle_plate: string;
    vehicle_category?: string;
    vehicle_id?: number;
    consent: true;
  }) => apiJson<{ driver: Driver }>(`${BASE}/driver/registration`, {
    method: "POST",
    body: JSON.stringify(body),
  }),
  updateProfile: (body: { full_name?: string; phone_number?: string }) =>
    apiJson<{ driver: Driver }>(`${BASE}/driver/profile`, { method: "PATCH", body: JSON.stringify(body) }),
  dashboard: () =>
    apiJson<{ driver: Driver; summary: DashboardSummary; notifications: Notification[] }>(`${BASE}/driver/dashboard`),
  setAvailability: (availability_status: string) =>
    apiJson<{ driver: Driver }>(`${BASE}/driver/availability`, {
      method: "PATCH",
      body: JSON.stringify({ availability_status }),
    }),
  notifications: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Notification>(`${BASE}/notifications?${qs}`);
  },
  markNotificationRead: (id: number) =>
    apiJson(`${BASE}/notifications/${id}/read`, { method: "POST" }),
  quests: () => apiJson<QuestWithProgress[]>(`${BASE}/quests`),
  joinQuest: (questId: number) =>
    apiJson<{ quest: any; driver_quest: any }>(`${BASE}/quests/${questId}/join`, { method: "POST" }),
  trips: (params?: { status?: string; page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Trip>(`${BASE}/trips?${qs}`);
  },
  availableTrips: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Trip>(`${BASE}/trips/available?${qs}`);
  },
  deliveryQuests: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Trip>(`${BASE}/driver/delivery-quests?${qs}`);
  },
  acceptDeliveryQuest: (tripId: number) =>
    apiJson<{ trip: Trip }>(`${BASE}/driver/delivery-quests/${tripId}/accept`, { method: "POST" }),
  submitOffer: (tripId: number, body: { amount_ksh: number; message?: string }) =>
    apiJson<{ negotiation_id: number; offer_id: number }>(`${BASE}/driver/trips/${tripId}/negotiate`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  acceptCustomerOffer: (tripId: number) =>
    apiJson<{ negotiation_id: number; offer_id: number }>(`${BASE}/driver/trips/${tripId}/accept-offer`, {
      method: "POST",
    }),
  negotiations: () => apiJson<DriverNegotiation[]>(`${BASE}/driver/negotiations`),
  respondNegotiation: (negotiationId: number, body: {
    action: "accept" | "counteroffer" | "reject";
    amount_ksh?: number;
  }) => apiJson<{ negotiation: ParcelNegotiation; trip: Trip; offer_id: number }>(
    `${BASE}/driver/negotiations/${negotiationId}/respond`,
    { method: "POST", body: JSON.stringify(body) },
  ),
  acceptTrip: (tripId: number) =>
    apiJson<{ trip: Trip }>(`${BASE}/trips/${tripId}/accept`, { method: "POST" }),
  updateTripStatus: (tripId: number, trip_status: Trip["trip_status"]) =>
    apiJson<{ trip: Trip }>(`${BASE}/trips/${tripId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ trip_status }),
    }),
  tripHistory: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Trip>(`${BASE}/trips/history?${qs}`);
  },
  earnings: (params?: { page?: number; per_page?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return apiJsonPaginated<Earnings>(`${BASE}/earnings?${qs}`);
  },
  earningsSummary: () => apiJson<{
    gross_amount_cents: number;
    deduction_amount_cents: number;
    net_amount_cents: number;
  }>(`${BASE}/earnings/summary`),
  earningsChart: (range?: string) => {
    const qs = range ? `?range=${range}` : "";
    return apiJson<{ range: string; data: { label: string; net_amount_cents: number }[] }>(
      `${BASE}/earnings/chart${qs}`
    );
  },
};

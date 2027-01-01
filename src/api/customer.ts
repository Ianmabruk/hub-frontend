import { API_BASE_URL } from "@/api/base";
import { apiJson, apiJsonPaginated } from "@/api/client";
import type { ParcelNegotiation, Trip } from "@/types";

const BASE = `${API_BASE_URL}/v1/customer`;

export interface SelectedParcelLocation {
  address: string;
  displayName: string;
  placeId: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface ResolvedParcelLocation {
  place_id: string;
  display_name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface PlaceSuggestion {
  place_id: string;
  text: string;
}

export interface DeliveryQuote {
  pickup: ResolvedParcelLocation;
  destination: ResolvedParcelLocation;
  distance_meters: number;
  distance_miles: string;
  billable_miles: number;
  rate_per_mile_ksh: string;
  delivery_fee_ksh: number;
  minimum_delivery_fee_ksh: number;
  maximum_delivery_fee_ksh: number;
  duration_seconds: number;
  route_polyline: string;
  quote_token: string;
}

export interface ParcelOrderInput {
  pickup_place_id: string;
  destination_place_id: string;
  quote_token: string;
  idempotency_key: string;
  required_vehicle_category?: "bicycle" | "motorbike" | "van" | "truck";
  parcel_category: string;
  parcel_weight_kg: number;
  parcel_description?: string;
  is_fragile: boolean;
  sender_name: string;
  sender_phone: string;
  recipient_name: string;
  recipient_phone: string;
  pickup_instructions?: string;
  delivery_instructions: string;
  proposed_price_ksh: number;
  parcel_photo_url?: string;
}

export const customerApi = {
  placesAutocomplete: (input: string) =>
    apiJson<{ suggestions: PlaceSuggestion[] }>(`${API_BASE_URL}/v1/maps/places/autocomplete`, {
      method: "POST",
      body: JSON.stringify({ input }),
    }),
  placeDetails: (placeId: string) =>
    apiJson<ResolvedParcelLocation>(
      `${API_BASE_URL}/v1/maps/places/details/${encodeURIComponent(placeId)}`
    ),
  quote: (route: Pick<ParcelOrderInput, "pickup_place_id" | "destination_place_id">) =>
    apiJson<DeliveryQuote>(`${BASE}/route-quotes`, {
    method: "POST",
    body: JSON.stringify(route),
  }),
  createOrder: (order: ParcelOrderInput) => apiJson<{ order: Trip; negotiation: ParcelNegotiation }>(`${BASE}/orders`, {
    method: "POST",
    body: JSON.stringify({ ...order, negotiation_workflow: "marketplace" }),
  }),
  negotiate: (id: number, body: {
    action: "accept" | "counteroffer" | "reject";
    amount_ksh?: number;
    negotiation_id?: number;
  }) =>
    apiJson<{ order: Trip; negotiation: ParcelNegotiation }>(`${BASE}/orders/${id}/negotiations`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  confirmDriver: (id: number, negotiationId: number) =>
    apiJson<{ order: Trip; negotiation: ParcelNegotiation }>(`${BASE}/orders/${id}/confirm-driver`, {
      method: "POST",
      body: JSON.stringify({ negotiation_id: negotiationId }),
    }),
  publishQuest: (id: number, negotiationId: number) =>
    apiJson<{ order: Trip; negotiation: ParcelNegotiation }>(`${BASE}/orders/${id}/publish`, {
      method: "POST",
      body: JSON.stringify({ negotiation_id: negotiationId }),
    }),
  orders: (page = 1) => apiJsonPaginated<Trip>(`${BASE}/orders?page=${page}&per_page=20`),
  order: (id: number) => apiJson<{ order: Trip; negotiation: ParcelNegotiation; driver: {
    full_name: string;
    profile_image: string | null;
    rating: number | null;
  } | null }>(`${BASE}/orders/${id}`),
  track: (reference: string) => apiJson<{ order: Trip; negotiation: ParcelNegotiation; driver: {
    full_name: string;
    profile_image: string | null;
    rating: number | null;
  } | null }>(`${BASE}/track/${encodeURIComponent(reference)}`),
};

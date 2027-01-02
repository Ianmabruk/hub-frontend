export type UserRole =
  | "driver"
  | "customer"
  | "super_admin"
  | "operations_admin"
  | "support_admin"
  | "finance_admin"
  | "read_only_admin";

export type DriverVerificationStatus =
  | "incomplete"
  | "pending"
  | "pending_verification"
  | "approved"
  | "rejected"
  | "suspended";
export type AvailabilityStatus = "online" | "offline" | "busy";
export type TripStatus =
  | "requested" | "available" | "pending_negotiation" | "awaiting_operator" | "counteroffered"
  | "awaiting_driver" | "driver_assigned" | "pickup_in_progress" | "accepted"
  | "arrived" | "picked_up" | "in_transit" | "in_progress" | "delivered"
  | "completed" | "cancelled";
export type EarningType = "trip_fare" | "bonus" | "quest_reward" | "adjustment";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type QuestPublicationStatus = "draft" | "published" | "paused" | "expired" | "archived";
export type DriverQuestStatus = "active" | "completed";
export type NotificationType = "info" | "promo" | "quest" | "trip" | "system" | "announcement";

export interface Vehicle {
  id: number;
  manufacturer: string;
  model: string;
  vehicle_type: "truck" | "van" | "motorbike" | "bicycle";
  display_name: string;
  description: string | null;
  image_url: string | null;
  xray_asset_url: string | null;
  cargo_capacity_kg: number;
  maximum_dimensions: Record<string, number> | null;
  status: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  role: UserRole;
  full_name: string | null;
  phone_number: string | null;
  account_status: string;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: number;
  user_id: number;
  full_name: string;
  phone_number: string | null;
  age?: number | null;
  vehicle_category?: string | null;
  vehicle_id?: number | null;
  vehicle?: Vehicle | null;
  vehicle_plate?: string | null;
  verification_submitted_at?: string | null;
  verification_reviewed_at?: string | null;
  verification_reviewed_by?: number | null;
  verification_rejection_reason?: string | null;
  document_submission_dates?: Partial<Record<"passport_photo" | "licence_front" | "licence_back" | "vehicle_photo", string | null>>;
  documents_submitted?: {
    passport_photo?: boolean;
    licence_front?: boolean;
    licence_back?: boolean;
    vehicle_photo?: boolean;
  };
  profile_image: string | null;
  verification_status: DriverVerificationStatus;
  availability_status: AvailabilityStatus;
  rating: number | null;
  total_trips: number;
  total_earnings_cents: number;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface Trip {
  id: number;
  driver_id: number | null;
  customer_id: number | null;
  order_reference: string | null;
  order_type: "ride" | "parcel";
  vehicle_type?: "truck" | "van" | "motorbike" | "bicycle" | "trailer" | null;
  required_vehicle_category?: "bicycle" | "motorbike" | "van" | "truck" | null;
  pickup_location: string;
  destination: string;
  pickup_latitude: number | null;
  pickup_longitude: number | null;
  destination_latitude: number | null;
  destination_longitude: number | null;
  trip_status: TripStatus;
  fare_amount_cents: number;
  route_distance_meters: number | null;
  distance_miles: number | null;
  billable_miles: number | null;
  rate_per_mile_ksh: number | null;
  delivery_fee_ksh: number | null;
  original_delivery_fee_ksh: number | null;
  proposed_price_ksh: number | null;
  minimum_delivery_fee_ksh: number | null;
  maximum_delivery_fee_ksh: number | null;
  agreed_delivery_fee_ksh: number | null;
  negotiation_status: string | null;
  negotiations?: ParcelNegotiation[];
  confirmed_at: string | null;
  quest_published_at?: string | null;
  can_accept?: boolean;
  has_negotiation?: boolean;
  parcel_photo_url: string | null;
  route_duration_seconds: number | null;
  route_polyline: string | null;
  parcel_category: string | null;
  parcel_weight_kg: number | null;
  parcel_description: string | null;
  is_fragile: boolean;
  sender_name: string | null;
  sender_phone: string | null;
  recipient_name: string | null;
  recipient_phone: string | null;
  pickup_instructions: string | null;
  delivery_instructions: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface ParcelNegotiationEvent {
  id: number;
  actor_user_id: number | null;
  actor_name: string | null;
  actor_role: "customer" | "driver" | "operator";
  action: "offer" | "counteroffer" | "accept" | "reject" | "withdraw";
  amount_ksh: number | null;
  offer_event_id: number | null;
  recipient_role?: "customer" | "driver" | "operator" | null;
  status?: string;
  created_at: string;
}

export interface ParcelNegotiation {
  id: number | null;
  driver_id?: number | null;
  driver_name?: string | null;
  status: string | null;
  current_offer: ParcelNegotiationEvent | null;
  current_offer_accepted_by: Array<"customer" | "driver" | "operator">;
  awaiting_role: "customer" | "driver" | "operator" | null;
  agreed_price_ksh: number | null;
  initial_offer_ksh?: number | null;
  minimum_price_ksh?: number | null;
  maximum_price_ksh?: number | null;
  history: ParcelNegotiationEvent[];
}

export interface Earnings {
  id: number;
  driver_id: number;
  trip_id: number | null;
  gross_amount_cents: number;
  deduction_amount_cents: number;
  net_amount_cents: number;
  earning_type: EarningType;
  payment_status: PaymentStatus;
  created_at: string;
}

export interface Quest {
  id: number;
  title: string;
  description: string | null;
  reward_amount_cents: number;
  requirements: string | null;
  start_date: string | null;
  end_date: string | null;
  publication_status: QuestPublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface DriverQuest {
  id: number;
  driver_id: number;
  quest_id: number;
  progress: number;
  completion_status: DriverQuestStatus;
  completed_at: string | null;
}

export interface QuestWithProgress extends Quest {
  my_progress: number;
  my_status: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string | null;
  notification_type: NotificationType;
  event_type?: string | null;
  resource_type?: string | null;
  resource_id?: number | null;
  payload?: Record<string, unknown> | null;
  read_at: string | null;
  created_at: string;
}

export interface DashboardSummary {
  total_earnings_cents: number;
  total_trips: number;
  completed_trips: number;
  active_quests: number;
  completed_quests: number;
}

export interface EarningsChartPoint {
  label: string;
  net_amount_cents: number;
}

export interface AdminOverview {
  total_drivers: number;
  approved_drivers: number;
  pending_verification: number;
  suspended_drivers: number;
  active_drivers: number;
  total_trips: number;
  completed_trips: number;
  cancelled_trips: number;
  total_driver_earnings_cents: number;
  total_quests: number;
  published_quests: number;
}

export interface IntegrationStatus {
  google_maps: { configured: boolean };
  cloudinary: { configured: boolean };
  email: { configured: boolean };
  push_notifications: { configured: boolean };
  payment_provider: { configured: boolean };
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  per_page: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
  unread_count?: number;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface AuthResponse {
  user: User;
  driver: Driver | null;
  access_token: string;
  refresh_token: string;
}

export const CENTS_PER_DOLLAR = 100;

export function formatMoney(cents: number | null | undefined): string {
  if (cents == null) return "$0.00";
  const dollars = cents / CENTS_PER_DOLLAR;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(dollars);
}

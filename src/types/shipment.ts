export type VehicleType = "trailer" | "van" | "motorbike" | "bicycle";
export type ParcelAnimationMode = "driver-loading" | "user-dispatch";

export type DeliveryStatus =
  | "unassigned"
  | "negotiating"
  | "accepted"
  | "loading"
  | "in_transit"
  | "delivered";

export interface ParcelItem {
  id: string;
  label: string;
  weightKg: number;
  volumeM3: number;
  isNew?: boolean;
  loaded: boolean;
}

export interface RouteDistanceMetrics {
  origin: string;
  destination: string;
  distanceKm: number | null;
  durationMin: number | null;
  estimatedFee: number | null;
  currency: string;
  calculationStatus: "idle" | "calculating" | "ready" | "error";
}

export interface ShipmentState {
  orderId: string;
  vehicleType: VehicleType;
  status: DeliveryStatus;
  capacityKg: number;
  capacityM3: number;
  parcels: ParcelItem[];
  routeMetrics: RouteDistanceMetrics;
}

import { VEHICLES } from "@/config/vehicles";
import type { Trip } from "@/types";
import type { DeliveryStatus, ParcelItem, ShipmentState, VehicleType } from "@/types/shipment";

const CATEGORY_VOLUMES: Record<string, number> = {
  documents: 0.002,
  small_package: 0.015,
  medium_package: 0.04,
  large_package: 0.12,
  electronics: 0.03,
  fragile: 0.04,
  clothing: 0.025,
  food: 0.04,
};

export function createShipmentState(
  trip: Trip,
  vehicleType: VehicleType,
  options: { isNew?: boolean; previewLoaded?: boolean } = {},
): ShipmentState {
  const status = deliveryStatusForTrip(trip);
  const actualLoaded = status === "loading" || status === "in_transit" || status === "delivered";
  const parcel: ParcelItem = {
    id: String(trip.id),
    label: trip.parcel_description?.trim() || trip.parcel_category?.replace(/_/g, " ") || "Parcel",
    weightKg: trip.parcel_weight_kg ?? 1,
    volumeM3: CATEGORY_VOLUMES[trip.parcel_category || ""] ?? 0.04,
    isNew: options.isNew,
    loaded: options.previewLoaded ?? actualLoaded,
  };
  const distanceKm = trip.route_distance_meters != null
    ? trip.route_distance_meters / 1000
    : trip.distance_miles != null
      ? trip.distance_miles * 1.609344
      : null;
  const vehicle = VEHICLES[vehicleType];

  return {
    orderId: String(trip.id),
    vehicleType,
    status,
    capacityKg: vehicle.maxWeightKg,
    capacityM3: vehicle.maxVolumeM3,
    parcels: [parcel],
    routeMetrics: {
      origin: trip.pickup_location,
      destination: trip.destination,
      distanceKm,
      durationMin: trip.route_duration_seconds == null ? null : trip.route_duration_seconds / 60,
      estimatedFee: trip.agreed_delivery_fee_ksh ?? trip.delivery_fee_ksh ?? trip.original_delivery_fee_ksh,
      currency: "KES",
      calculationStatus: distanceKm == null ? "error" : "ready",
    },
  };
}

function deliveryStatusForTrip(trip: Trip): DeliveryStatus {
  if (trip.trip_status === "delivered" || trip.trip_status === "completed") return "delivered";
  if (trip.trip_status === "in_transit" || trip.trip_status === "in_progress") return "in_transit";
  if (trip.trip_status === "picked_up") return "loading";
  if (trip.trip_status === "requested" || trip.trip_status === "pending_negotiation") return "negotiating";
  if (trip.trip_status === "cancelled") return "unassigned";
  return trip.driver_id == null && !trip.confirmed_at ? "negotiating" : "accepted";
}

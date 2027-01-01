import type { Trip } from "@/types";
import type { DeliveryFleetVehicle } from "@/components/DeliveryFleetAnimation";

type DeliveryAssignmentState = Pick<Trip, "driver_id" | "confirmed_at" | "trip_status">;

/**
 * Treat a delivery as accepted only after the backend has assigned a driver.
 * This keeps customer and driver screens on the same assignment state.
 */
export function isDeliveryAccepted(
  delivery: DeliveryAssignmentState | null | undefined,
  expectedDriverId?: number | null,
): boolean {
  if (
    !delivery
    || delivery.driver_id == null
    || !delivery.confirmed_at
    || delivery.trip_status === "cancelled"
  ) {
    return false;
  }

  return expectedDriverId == null || delivery.driver_id === expectedDriverId;
}

/**
 * Return only vehicle types for which approved local photos exist.
 * Bicycles intentionally use a neutral text fallback instead of a mismatched image.
 */
export function deliveryFleetVehicleType(
  vehicleType?: string | null,
): DeliveryFleetVehicle | null {
  switch (vehicleType?.trim().toLowerCase()) {
    case "truck":
    case "trailer":
    case "lorry":
      return "truck";
    case "van":
      return "van";
    case "motorbike":
    case "motorcycle":
      return "motorbike";
    default:
      return null;
  }
}

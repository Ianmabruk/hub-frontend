import { describe, expect, it } from "vitest";
import { deliveryFleetVehicleType, isDeliveryAccepted } from "@/utils/deliveryAcceptance";

describe("deliveryAcceptance", () => {
  it("requires a confirmed, non-cancelled driver assignment", () => {
    const trip = {
      driver_id: 12,
      confirmed_at: "2026-01-01T10:00:00Z",
      trip_status: "driver_assigned",
    } as const;

    expect(isDeliveryAccepted(trip)).toBe(true);
    expect(isDeliveryAccepted(trip, 12)).toBe(true);
    expect(isDeliveryAccepted(trip, 13)).toBe(false);
    expect(isDeliveryAccepted({ ...trip, confirmed_at: null })).toBe(false);
    expect(isDeliveryAccepted({ ...trip, trip_status: "cancelled" })).toBe(false);
  });

  it("maps only supported photo-backed vehicle categories", () => {
    expect(deliveryFleetVehicleType(" TRUCK ")).toBe("truck");
    expect(deliveryFleetVehicleType("trailer")).toBe("truck");
    expect(deliveryFleetVehicleType("motorcycle")).toBe("motorbike");
    expect(deliveryFleetVehicleType("bicycle")).toBeNull();
    expect(deliveryFleetVehicleType(undefined)).toBeNull();
  });
});

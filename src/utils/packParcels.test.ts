import { describe, expect, it } from "vitest";
import { VEHICLES } from "@/config/vehicles";
import type { ParcelItem, VehicleType } from "@/types/shipment";
import { computeBayLayout } from "@/utils/packParcels";

function makeParcels(count: number, loadedCount = count): ParcelItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `parcel-${index}`,
    label: `Parcel ${index}`,
    weightKg: 2,
    volumeM3: 0.1,
    loaded: index < loadedCount,
  }));
}

describe("computeBayLayout", () => {
  it.each(["trailer", "van", "motorbike"] as VehicleType[])(
    "packs %s parcels inside the bay without overlap",
    (vehicleType) => {
      const bounds = VEHICLES[vehicleType].bayBounds;
      const layout = computeBayLayout(vehicleType, makeParcels(6, 3), bounds);

      expect(layout.placedParcels).toHaveLength(6);
      expect(layout.loadedCount).toBe(3);
      for (const parcel of layout.placedParcels) {
        expect(parcel.x).toBeGreaterThanOrEqual(bounds.x);
        expect(parcel.y).toBeGreaterThanOrEqual(bounds.y);
        expect(parcel.x + parcel.w).toBeLessThanOrEqual(bounds.x + bounds.width);
        expect(parcel.y + parcel.h).toBeLessThanOrEqual(bounds.y + bounds.height);
      }
      for (let left = 0; left < layout.placedParcels.length; left += 1) {
        for (let right = left + 1; right < layout.placedParcels.length; right += 1) {
          const a = layout.placedParcels[left];
          const b = layout.placedParcels[right];
          expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
        }
      }
    },
  );

  it("counts only loaded cargo for bay fill and reports capacity overflow", () => {
    const layout = computeBayLayout("van", [
      { id: "one", label: "Large", weightKg: 1600, volumeM3: 8, loaded: true, isNew: true },
    ], VEHICLES.van.bayBounds);

    expect(layout.loadedCount).toBe(1);
    expect(layout.fillPct).toBe(100);
    expect(layout.totalWeightKg).toBe(1600);
    expect(layout.remainingKg).toBe(0);
    expect(layout.overflowWarning).toBe(true);
    expect(layout.placedParcels[0].isNew).toBe(true);
  });

  it("returns an empty bay without a fill or overflow warning", () => {
    const layout = computeBayLayout("trailer", [], VEHICLES.trailer.bayBounds);

    expect(layout.placedParcels).toEqual([]);
    expect(layout.loadedCount).toBe(0);
    expect(layout.fillPct).toBe(0);
    expect(layout.remainingKg).toBe(VEHICLES.trailer.maxWeightKg);
    expect(layout.overflowWarning).toBe(false);
  });
});

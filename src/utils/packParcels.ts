import { VEHICLES, type BayBounds, type VehiclePackingMode } from "@/config/vehicles";
import type { ParcelItem, VehicleType } from "@/types/shipment";

export interface PlacedParcel extends ParcelItem {
  x: number;
  y: number;
  w: number;
  h: number;
  delayMs: number;
}

export interface BayLayout {
  placedParcels: PlacedParcel[];
  fillPct: number;
  loadedCount: number;
  totalWeightKg: number;
  remainingKg: number;
  overflowWarning: boolean;
}

export function computeBayLayout(
  vehicleType: VehicleType,
  parcels: readonly ParcelItem[],
  bayBounds: BayBounds,
): BayLayout {
  const vehicle = VEHICLES[vehicleType];
  const loadedParcels = parcels.filter((parcel) => parcel.loaded);
  const totalWeightKg = parcels.reduce((total, parcel) => total + parcel.weightKg, 0);
  const totalVolumeM3 = parcels.reduce((total, parcel) => total + parcel.volumeM3, 0);
  const loadedVolumeM3 = loadedParcels.reduce((total, parcel) => total + parcel.volumeM3, 0);
  const placedParcels = packPositions(vehicle.packingMode, parcels, bayBounds);

  return {
    placedParcels,
    fillPct: Math.min(100, Math.max(0, Math.round((loadedVolumeM3 / vehicle.maxVolumeM3) * 100))),
    loadedCount: loadedParcels.length,
    totalWeightKg,
    remainingKg: Math.max(0, vehicle.maxWeightKg - totalWeightKg),
    overflowWarning:
      totalWeightKg > vehicle.maxWeightKg
      || totalVolumeM3 > vehicle.maxVolumeM3
      || placedParcels.length < parcels.length,
  };
}

function packPositions(
  mode: VehiclePackingMode,
  parcels: readonly ParcelItem[],
  bounds: BayBounds,
): PlacedParcel[] {
  if (!parcels.length || bounds.width <= 0 || bounds.height <= 0) return [];

  const columns = mode === "grid-stack"
    ? Math.min(3, parcels.length)
    : mode === "compact-rows"
      ? Math.ceil(parcels.length / 2)
      : 1;
  const rows = Math.ceil(parcels.length / columns);
  const cellWidth = bounds.width / columns;
  const cellHeight = bounds.height / rows;
  const gap = Math.min(4, cellWidth * 0.08, cellHeight * 0.08);

  return parcels.map((parcel, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    return {
      ...parcel,
      x: bounds.x + column * cellWidth + gap / 2,
      y: bounds.y + bounds.height - (row + 1) * cellHeight + gap / 2,
      w: Math.max(0, cellWidth - gap),
      h: Math.max(0, cellHeight - gap),
      delayMs: index * 110,
    };
  });
}

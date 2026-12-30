import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Box, RotateCw } from "lucide-react";
import { VEHICLES, type VehicleSpec } from "@/config/vehicles";
import type { ShipmentState, VehicleType } from "@/types/shipment";
import { computeBayLayout } from "@/utils/packParcels";
import { ParcelFillLayer } from "@/components/shipment/ParcelFillLayer";
import { TruckDistanceFooter } from "@/components/shipment/TruckDistanceFooter";

export function VehicleBayStage({
  shipment,
  mode,
  vehicleType: vehicleTypeProp,
  onVehicleTypeChange,
  onRetryRoute,
}: {
  shipment: ShipmentState | null;
  mode: "driver-loading" | "user-dispatch";
  vehicleType?: VehicleType;
  onVehicleTypeChange?: (vehicleType: VehicleType) => void;
  onRetryRoute?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [replayKey, setReplayKey] = useState(0);
  const vehicleType = vehicleTypeProp || shipment?.vehicleType || "van";
  const vehicle = VEHICLES[vehicleType];
  const layout = shipment
    ? computeBayLayout(vehicleType, shipment.parcels, vehicle.bayBounds)
    : computeBayLayout(vehicleType, [], vehicle.bayBounds);

  return (
    <section className="min-w-0 overflow-hidden rounded-[22px] border border-[#ECEEF2] bg-white shadow-[0_8px_24px_rgba(17,19,21,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-1 pt-4 sm:px-5">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#8E95A2]">
            {mode === "driver-loading" ? "Driver loading bay" : "Dispatch preview"}
          </p>
          <h2 className="mt-1 text-sm font-extrabold text-[#111315]">{shipment ? vehicle.label : "Parked vehicle"}</h2>
        </div>
        {mode === "user-dispatch" && onVehicleTypeChange && (
          <fieldset className="flex min-w-0 flex-wrap gap-1.5" aria-label="Choose a delivery vehicle">
            {Object.values(VEHICLES).map((option) => (
              <button
                key={option.type}
                type="button"
                onClick={() => onVehicleTypeChange(option.type)}
                aria-pressed={option.type === vehicleType}
                className={`rounded-full border px-2.5 py-1.5 text-[9px] font-bold transition ${
                  option.type === vehicleType ? "border-[#F5A623] bg-[#FFF3D9] text-[#111315]" : "border-[#ECEEF2] bg-white text-[#737B86] hover:border-[#D2D6DB]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
        )}
      </div>
      <div className="relative px-2 pb-1 sm:px-4">
        <div className="pointer-events-none absolute left-5 top-4 z-10 rounded-full border border-white/80 bg-white/90 px-2.5 py-1.5 text-[9px] font-bold text-[#414852] shadow-sm backdrop-blur-sm sm:left-7">
          {shipment ? `${layout.loadedCount} / ${shipment.parcels.length} parcels · ${layout.fillPct}% full` : "Standby · empty bay"}
        </div>
        <svg viewBox={vehicle.viewBox} className="block h-auto max-h-[340px] w-full overflow-visible" role="img" aria-label={`${vehicle.label} with a translucent cutaway cargo bay`}>
          <defs>
            <clipPath id="cargo-clip">
              <rect x={vehicle.bayBounds.x} y={vehicle.bayBounds.y} width={vehicle.bayBounds.width} height={vehicle.bayBounds.height} rx="4" />
            </clipPath>
            <linearGradient id="bay-floor" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#F5F7F9" />
              <stop offset="1" stopColor="#CBD2D9" />
            </linearGradient>
          </defs>
          <g id="shell-back">
            {vehicle.rig.shellBack.map((shape, index) => renderShape(shape, `back-${index}`))}
            <rect x={vehicle.bayBounds.x} y={vehicle.bayBounds.y + vehicle.bayBounds.height - 9} width={vehicle.bayBounds.width} height="9" fill="url(#bay-floor)" />
          </g>
          <ParcelFillLayer parcels={layout.placedParcels} mode={mode} />
          <g id="shell-glass">{vehicle.rig.shellGlass.map((shape, index) => renderShape(shape, `glass-${index}`))}</g>
          <motion.g
            key={replayKey}
            initial={prefersReducedMotion ? false : { x: vehicleType === "motorbike" ? 90 : 130 }}
            animate={{ x: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            id="shell-foreground"
          >
            {vehicle.rig.shellForeground.map((shape, index) => renderShape(shape, `front-${index}`))}
            {vehicle.wheelCenterCoords.map((wheel) => (
              <motion.g
                key={`${wheel.x}-${wheel.y}`}
                style={{ transformOrigin: `${wheel.x}px ${wheel.y}px` }}
                initial={prefersReducedMotion ? false : { rotate: 0 }}
                animate={{ rotate: prefersReducedMotion ? 0 : 360 }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, ease: "linear" }}
              >
                <circle cx={wheel.x} cy={wheel.y} r={wheel.radius} fill="#202429" stroke="#121518" strokeWidth="3" />
                <circle cx={wheel.x} cy={wheel.y} r={wheel.radius * 0.58} fill="#707983" stroke="#CFD4D9" strokeWidth="2" />
                <path d={`M${wheel.x} ${wheel.y - wheel.radius * 0.48}v${wheel.radius * 0.96}M${wheel.x - wheel.radius * 0.48} ${wheel.y}h${wheel.radius * 0.96}`} stroke="#E6E9EC" strokeWidth="2" />
                <circle cx={wheel.x} cy={wheel.y} r={wheel.radius * 0.13} fill="#F5A623" />
              </motion.g>
            ))}
          </motion.g>
          {layout.overflowWarning && (
            <g transform={`translate(${Number(vehicle.viewBox.split(" ")[2]) - 29} 22)`} aria-label="Cargo exceeds vehicle capacity">
              <circle r="12" fill="#FEE2E2" stroke="#B42318" strokeWidth="1.5" />
              <text y="4" textAnchor="middle" fill="#B42318" fontSize="14" fontWeight="800">!</text>
            </g>
          )}
        </svg>
        {layout.overflowWarning && shipment && (
          <p role="alert" className="mx-2 mb-2 flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700 sm:mx-3">
            <Box size={13} /> Cargo exceeds this vehicle’s weight or volume capacity.
          </p>
        )}
      </div>
      {shipment ? (
        <TruckDistanceFooter metrics={shipment.routeMetrics} onRetry={onRetryRoute} />
      ) : (
        <div className="flex items-center justify-between border-t border-[#ECEEF2] px-4 py-3 text-[10px] text-[#8E95A2]">
          <span>Available for the next delivery</span>
          <button type="button" onClick={() => setReplayKey((key) => key + 1)} className="inline-flex items-center gap-1.5 font-bold text-[#515965] hover:text-[#111315]">
            <RotateCw size={12} /> Replay
          </button>
        </div>
      )}
      {shipment && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#F2F3F5] bg-[#FCFCFD] px-4 py-2 text-[9px] text-[#737B86]">
          <span>Capacity remaining</span>
          <span className="tabular-nums font-bold text-[#414852]">{layout.remainingKg.toLocaleString("en-KE")} kg of {vehicle.maxWeightKg.toLocaleString("en-KE")} kg</span>
        </div>
      )}
      {mode === "user-dispatch" && shipment && (
        <div className="border-t border-[#F2F3F5] bg-[#FCFCFD] px-4 py-2 text-[9px] leading-4 text-[#737B86]">
          Preview only · the driver confirms physical pickup from their active delivery screen.
        </div>
      )}
    </section>
  );
}

type Shape = VehicleSpec["rig"]["shellBack"][number];

function renderShape(shape: Shape, key: string) {
  if (shape.kind === "path") {
    return <path key={key} d={shape.d} fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} fillOpacity={shape.fillOpacity} strokeLinejoin={shape.lineJoin} strokeLinecap={shape.lineCap} />;
  }
  if (shape.kind === "rect") {
    return <rect key={key} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.rx} fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} fillOpacity={shape.fillOpacity} />;
  }
  if (shape.kind === "circle") {
    return <circle key={key} cx={shape.cx} cy={shape.cy} r={shape.radius} fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
  }
  return <line key={key} x1={shape.x1} y1={shape.y1} x2={shape.x2} y2={shape.y2} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
}

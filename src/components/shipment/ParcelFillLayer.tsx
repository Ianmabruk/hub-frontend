import { motion } from "framer-motion";
import type { ParcelAnimationMode } from "@/types/shipment";
import type { PlacedParcel } from "@/utils/packParcels";

export function ParcelFillLayer({
  parcels,
  mode,
}: {
  parcels: readonly PlacedParcel[];
  mode: ParcelAnimationMode;
}) {
  return (
    <g id="parcels-layer" clipPath="url(#cargo-clip)" aria-label={mode === "driver-loading" ? "Loaded parcels" : "Dispatch preview cargo"}>
      {parcels.filter((parcel) => parcel.loaded).map((parcel) => {
        const fill = parcel.isNew ? "#F97316" : mode === "user-dispatch" ? "#65707B" : "#58626D";
        const stroke = parcel.isNew ? "#C2410C" : "#343A41";

        return (
          <motion.g
            key={parcel.id}
            initial={{ opacity: 0, x: -8, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={{ delay: parcel.delayMs / 1000, duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.rect
              x={parcel.x}
              y={parcel.y}
              width={parcel.w}
              height={parcel.h}
              rx={Math.min(5, parcel.h * 0.12)}
              fill={fill}
              stroke={stroke}
              strokeWidth={Math.max(1, Math.min(2, parcel.h * 0.08))}
              animate={parcel.isNew ? { opacity: [1, 0.84, 1] } : undefined}
              transition={parcel.isNew ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" } : undefined}
            />
            <path
              d={`M${parcel.x + parcel.w * 0.5} ${parcel.y + 1}v${Math.max(0, parcel.h - 2)}`}
              stroke={parcel.isNew ? "#FDBA74" : "#9CA3AF"}
              strokeWidth={Math.max(1, Math.min(2, parcel.w * 0.035))}
              opacity="0.75"
            />
            {parcel.h > 22 && (
              <text
                x={parcel.x + parcel.w / 2}
                y={parcel.y + parcel.h / 2 + 3}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={Math.min(10, parcel.h * 0.27)}
                fontWeight="700"
              >
                {parcel.label.slice(0, 12)}
              </text>
            )}
          </motion.g>
        );
      })}
    </g>
  );
}

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { TaxiSprite } from "@/components/BrandIcons";
import { mapsApi } from "@/api/settings";

interface CityMapCanvasProps {
  className?: string;
  compact?: boolean;
  surge?: boolean;
  showTaxi?: boolean;
}

export function CityMapCanvas({
  className = "",
  compact = false,
  surge = true,
  showTaxi = true,
}: CityMapCanvasProps) {
  const [mapUrl, setMapUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    void mapsApi.staticCityMap().then((image) => {
      objectUrl = URL.createObjectURL(image);
      if (cancelled) URL.revokeObjectURL(objectUrl);
      else setMapUrl(objectUrl);
    }).catch(() => {
      if (!cancelled) setMapUrl(null);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <div
      className={`relative isolate overflow-hidden bg-[#F3F4F6] ${className}`}
      aria-label="Illustrated city map"
      role="region"
    >
      <svg
          viewBox="0 0 360 250"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <rect width="360" height="250" fill="#F3F4F6" />
          <path
            d="M12 12h72v48H12zm94 8h74v48h-74zm96-8h66v54h-66zm83 15h65v38h-65zM25 92h75v44H25zm93-6h65v55h-65zm86 4h76v43h-76zm95-4h52v53h-52zM6 164h77v54H6zm94 4h76v48h-76zm94-6h70v55h-70zm88 2h75v52h-75z"
            fill="#E8EAED"
          />
          <path d="M0 75h360M0 151h360M91 0v250m96-250v250m89-250v250" stroke="#FFF" strokeWidth="15" />
          <path
            d="M0 75h360M0 151h360M91 0v250m96-250v250m89-250v250"
            stroke="#D1D5DB"
            strokeWidth="1.5"
            strokeDasharray="3 7"
          />
          <text x="12" y="71" fill="#9299A3" fontSize="8" letterSpacing="1.2">W 34TH ST</text>
          <text x="222" y="146" fill="#9299A3" fontSize="8" letterSpacing="1.2">W 33RD ST</text>
          <text x="13" y="147" fill="#9299A3" fontSize="8" letterSpacing="1.2">W 21ST ST</text>
          <path
            d="M44 195c41-49 57-23 89-62 28-34 51-18 83-42 32-23 49-9 85-43"
            fill="none"
            stroke="#111315"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="5 6"
            opacity=".62"
          />
          <motion.path
            d="M44 195c41-49 57-23 89-62 28-34 51-18 83-42 32-23 49-9 85-43"
            fill="none"
            stroke="#F5A623"
            strokeWidth="4"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          />
      </svg>
      {mapUrl && (
        <img
          src={mapUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {surge && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 56 48%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M14 1h14l13 23-13 23H14L1 24 14 1Z%22 fill=%22none%22 stroke=%22%23F5A623%22 stroke-opacity=%22.45%22/%3E%3C/svg%3E')] bg-[length:42px_36px]"
          animate={{ opacity: [0.18, 0.44, 0.18] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        />
      )}

      {showTaxi && (
        <motion.div
          className="absolute left-[13%] top-[61%] w-[66px] drop-shadow-[0_6px_7px_rgba(17,19,21,0.2)]"
          animate={{
            x: [0, 60, 128, 178],
            y: [0, -32, -66, -100],
            rotate: [0, -12, -8, -16],
          }}
          transition={{ duration: 4.8, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
          aria-hidden="true"
        >
          <TaxiSprite className="h-auto w-full" />
        </motion.div>
      )}

      <div className={`pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 shadow-[0_4px_14px_rgba(17,19,21,0.08)] backdrop-blur ${compact ? "text-[10px]" : "text-xs"}`}>
        <span className="h-2 w-2 rounded-full bg-[#F5A623]" />
        <span className="font-semibold text-[#111315]">{mapUrl ? "Google Maps" : "Illustrated map"}</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-[#1C1F24] px-3 py-2 text-[10px] font-semibold text-white shadow-lg">
        <MapPin size={12} className="text-[#F5A623]" />
        <span>{mapUrl ? "Static map" : "Illustration"}</span>
      </div>
    </div>
  );
}

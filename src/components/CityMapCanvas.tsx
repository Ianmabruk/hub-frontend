import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { TaxiSprite } from "@/components/BrandIcons";
import { mapsApi } from "@/api/settings";
import { loadGoogleMaps } from "@/lib/googleMaps";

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
  const mapContainer = useRef<HTMLDivElement>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapLoadError, setMapLoadError] = useState(false);
  const mapsConfig = useQuery({
    queryKey: ["maps", "config"],
    queryFn: mapsApi.config,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const apiKey = mapsConfig.data?.google_maps_browser_api_key;

  useEffect(() => {
    if (!apiKey || !mapContainer.current) return;

    let cancelled = false;
    let tilesLoaded = false;
    let tilesListener: google.maps.MapsEventListener | undefined;
    setMapReady(false);
    setMapLoadError(false);

    const timeout = window.setTimeout(() => {
      if (!cancelled && !tilesLoaded) setMapLoadError(true);
    }, 12000);

    loadGoogleMaps(apiKey)
      .then((maps) => {
        if (cancelled || !mapContainer.current) return;
        const map = new maps.Map(mapContainer.current, {
          center: { lat: 40.7506, lng: -73.9935 },
          zoom: 14,
          mapId: mapsConfig.data?.google_maps_map_id || undefined,
          disableDefaultUI: compact,
          zoomControl: !compact,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
          styles: [
            { featureType: "poi", stylers: [{ visibility: "off" }] },
            { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#F3F4F6" }] },
            { featureType: "road", elementType: "geometry", stylers: [{ color: "#FFFFFF" }] },
            { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#D1D5DB" }] },
            { featureType: "water", elementType: "geometry", stylers: [{ color: "#E5EEF2" }] },
          ],
        });
        tilesListener = maps.event.addListenerOnce(map, "tilesloaded", () => {
          tilesLoaded = true;
          window.clearTimeout(timeout);
          if (!cancelled) setMapReady(true);
        });
      })
      .catch(() => {
        window.clearTimeout(timeout);
        if (!cancelled) setMapLoadError(true);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      tilesListener?.remove();
    };
  }, [apiKey, compact, mapsConfig.data?.google_maps_map_id]);

  const mapStatus = mapReady
    ? "Google Maps"
    : mapLoadError
      ? "Google Maps unavailable"
      : mapsConfig.isError
        ? "Map configuration unavailable"
        : apiKey
          ? "Loading Google Maps"
          : "Street map";

  return (
    <div
      className={`relative isolate overflow-hidden bg-[#F3F4F6] ${className}`}
      aria-label={mapReady ? "Google map" : "Offline illustrated city map"}
      role="region"
    >
      <div
        ref={mapContainer}
        className={`absolute inset-0 transition-opacity ${mapReady ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden={!mapReady}
      />

      {!mapReady && (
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
      )}

      {surge && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 56 48%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M14 1h14l13 23-13 23H14L1 24 14 1Z%22 fill=%22none%22 stroke=%22%23F5A623%22 stroke-opacity=%22.45%22/%3E%3C/svg%3E')] bg-[length:42px_36px]"
          animate={{ opacity: [0.18, 0.44, 0.18] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        />
      )}

      {showTaxi && !mapReady && (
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
        <span className="font-semibold text-[#111315]">{mapStatus}</span>
      </div>
      {!mapReady && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-[#1C1F24] px-3 py-2 text-[10px] font-semibold text-white shadow-lg">
          <MapPin size={12} className="text-[#F5A623]" />
          <span>{mapLoadError ? "Using offline map" : mapsConfig.isError ? "Map configuration unavailable" : apiKey ? "Loading Google Maps" : "Offline map"}</span>
        </div>
      )}
    </div>
  );
}

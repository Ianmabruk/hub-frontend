import { ArrowRight, Clock3, RotateCw } from "lucide-react";
import type { RouteDistanceMetrics } from "@/types/shipment";

export function TruckDistanceFooter({
  metrics,
  onRetry,
}: {
  metrics: RouteDistanceMetrics;
  onRetry?: () => void;
}) {
  return (
    <footer className="grid min-w-0 gap-3 border-t border-[#ECEEF2] bg-white px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8E95A2]">Route</p>
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-semibold text-[#414852]">
          <span className="min-w-0 truncate" title={metrics.origin}>{metrics.origin || "Pickup"}</span>
          <ArrowRight size={13} className="shrink-0 text-[#F5A623]" />
          <span className="min-w-0 truncate" title={metrics.destination}>{metrics.destination || "Destination"}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:justify-end">
        <div aria-live="polite" className="min-w-[96px]">
          {metrics.calculationStatus === "calculating" ? (
            <span className="inline-flex items-center gap-2 text-[10px] font-medium text-[#737B86]">
              <span className="h-3 w-14 animate-pulse rounded-full bg-[#ECEEF2]" />
              Calculating
            </span>
          ) : metrics.calculationStatus === "ready" && metrics.distanceKm != null ? (
            <>
              <p className="text-[9px] font-semibold text-[#8E95A2]">Live distance</p>
              <p className="tabular-nums text-sm font-extrabold tracking-tight text-[#111315]">{metrics.distanceKm.toFixed(1)} km</p>
            </>
          ) : metrics.calculationStatus === "error" ? (
            <div role="status">
              <p className="text-[10px] font-semibold text-[#B42318]">Distance unavailable</p>
              <button type="button" onClick={onRetry} disabled={!onRetry} className="mt-0.5 inline-flex items-center gap-1 text-[9px] font-bold text-[#737B86] underline disabled:no-underline">
                <RotateCw size={10} /> Retry route estimate
              </button>
            </div>
          ) : (
            <p className="text-[10px] text-[#8E95A2]">Select a route to calculate distance</p>
          )}
        </div>

        {metrics.durationMin != null && (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#515965]">
            <Clock3 size={13} className="text-[#8E95A2]" />
            {formatDuration(metrics.durationMin)}
          </div>
        )}
        {metrics.estimatedFee != null && (
          <div className="rounded-[10px] bg-[#FFF3D9] px-2.5 py-1.5">
            <p className="text-[8px] font-semibold text-[#8A5E12]">Est. fee</p>
            <p className="text-[11px] font-extrabold text-[#111315]">
              {new Intl.NumberFormat("en-KE", { style: "currency", currency: metrics.currency, maximumFractionDigits: 0 }).format(metrics.estimatedFee)}
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}

function formatDuration(durationMin: number) {
  const minutes = Math.max(1, Math.round(durationMin));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${minutes} min`;
}

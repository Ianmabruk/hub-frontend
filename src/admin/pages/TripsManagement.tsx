import { useQuery } from "@tanstack/react-query";
import { MapPinned } from "lucide-react";
import { adminApi } from "@/admin/api/adminApi";
import { StatusBadge } from "@/admin/components/MetricCard";
import { ParcelRouteMap, type ParcelMapPoint } from "@/customer/CustomerPages";
import type { Driver, ParcelNegotiation, ParcelNegotiationEvent, Trip, User } from "@/types";

export function TripsManagement() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "trips"],
    queryFn: () => adminApi.trips(),
  });
  const parcels = useQuery({
    queryKey: ["admin", "parcels"],
    queryFn: () => adminApi.parcels(),
    refetchInterval: 15000,
  });
  const items = (data?.items || [] || []).map((t: any) => t);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Trip Management</h1>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Trip</th>
              <th className="p-3 text-text-muted font-medium">Driver</th>
              <th className="p-3 text-text-muted font-medium">Route</th>
              <th className="p-3 text-text-muted font-medium">Status</th>
              <th className="p-3 text-text-muted font-medium">Fare</th>
              <th className="p-3 text-text-muted font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((t: any) => (
              <tr key={t.id} className="border-b border-border-subtle">
                <td className="p-3 text-ink font-medium">{t.order_reference || `#${t.id}`}</td>
                <td className="p-3 text-ink">{t.driver_id ? `Driver ${t.driver_id}` : "Unassigned"}{t.order_type === "parcel" && <div className="text-xs text-text-muted">Parcel · {t.parcel_category?.replace(/_/g, " ")}</div>}</td>
                <td className="p-3">
                  <div className="text-ink text-sm">{t.pickup_location}</div>
                  <div className="text-xs text-text-muted">{t.destination}</div>
                </td>
                <td className="p-3"><StatusBadge status={t.trip_status} /></td>
                <td className="p-3 text-ink">{t.order_type === "parcel" ? `KSh ${t.delivery_fee_ksh ?? 0}` : `$${((t.fare_amount_cents ?? 0) / 100).toFixed(2)}`}</td>
                <td className="p-3 text-text-muted">{new Date(t.created_at).toLocaleDateString()}</td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="p-4 text-center text-text-muted">No trips.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-ink">Parcel bookings &amp; negotiations</h2>
        {parcels.isLoading ? <div className="h-20 animate-pulse-soft rounded-xl bg-surface" /> : parcels.error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{parcels.error.message}</p>
        ) : parcels.data?.items.length ? (
          <div className="space-y-3">
            {parcels.data.items.map((parcel) => (
              <AdminParcelCard key={parcel.order.id} parcel={parcel} />
            ))}
          </div>
        ) : <p className="rounded-xl bg-surface p-4 text-sm text-text-muted">No parcel bookings.</p>}
      </section>
    </div>
  );
}

function AdminParcelCard({ parcel }: {
  parcel: {
    order: Trip;
      negotiation: ParcelNegotiation | null;
      negotiations?: ParcelNegotiation[];
    customer: User | null;
    driver: Driver | null;
  };
}) {
  const order = parcel.order;
    const negotiation = parcel.negotiation;
    const offer = negotiation?.current_offer;
  const pickup: ParcelMapPoint = {
    address: order.pickup_location,
    latitude: order.pickup_latitude,
    longitude: order.pickup_longitude,
  };
  const destination: ParcelMapPoint = {
    address: order.destination,
    latitude: order.destination_latitude,
    longitude: order.destination_longitude,
  };

  return (
    <article className="grid gap-4 rounded-[18px] border border-border-subtle bg-white p-4 shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#A06C11]">{order.order_reference}</p>
            <p className="mt-1 text-sm font-bold text-ink">{parcel.customer?.full_name || "Customer"}</p>
            <p className="text-xs text-text-muted">{parcel.customer?.email} · {order.sender_phone}</p>
          </div>
          <StatusBadge status={order.trip_status} />
        </div>
        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
          <div><p className="text-text-muted">Pickup</p><p className="font-medium text-ink">{order.pickup_location}</p></div>
          <div><p className="text-text-muted">Destination</p><p className="font-medium text-ink">{order.destination}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-text-muted">
          <span>
            {order.distance_miles?.toFixed(2)} road mi
            {order.billable_miles != null ? ` · ${order.billable_miles} billable mi` : ""}
            {" · "}{formatDuration(order.route_duration_seconds)}
          </span>
          <span>Calculated {formatKsh(order.original_delivery_fee_ksh ?? order.delivery_fee_ksh)}</span>
          {offer && <span>Current offer {formatKsh(offer.amount_ksh)}</span>}
          {order.agreed_delivery_fee_ksh != null && <span className="font-bold text-ink">Agreed {formatKsh(order.agreed_delivery_fee_ksh)}</span>}
          {parcel.driver && <span>Driver: {parcel.driver.full_name}</span>}
        </div>
        {order.parcel_photo_url && <img src={order.parcel_photo_url} alt="Customer-provided parcel" className="mt-3 max-h-44 rounded-xl object-cover" />}
        {parcel.negotiations?.length ? (
          <div className="mt-3 space-y-2 border-t border-border-subtle pt-3">
            {parcel.negotiations.map((item, index) => {
              const driverEvent = item.history.find((event) => event.actor_role === "driver");
              return (
                <details key={item.id ?? index} className="rounded-lg bg-surface px-3 py-2">
                  <summary className="cursor-pointer text-[10px] font-semibold text-ink">
                    {driverEvent?.actor_name || "Initial customer offer"} · {item.status || "No negotiation"} · {formatKsh(item.current_offer?.amount_ksh)}
                  </summary>
                  <NegotiationHistory events={item.history} />
                </details>
              );
            })}
          </div>
        ) : negotiation ? <NegotiationHistory events={negotiation.history} /> : (
          <p className="mt-3 text-[10px] text-text-muted">No negotiation history.</p>
        )}
      </div>
      <div className="min-w-0">
        <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-text-muted"><MapPinned size={14} /> Verified Google driving route</p>
        <div className="h-[230px] overflow-hidden rounded-xl border border-border-subtle">
          <ParcelRouteMap
            pickup={pickup}
            destination={destination}
            routePolyline={order.route_polyline}
          />
        </div>
      </div>
    </article>
  );
}

function NegotiationHistory({ events }: { events: ParcelNegotiationEvent[] }) {
  if (!events.length) return <p className="mt-3 text-[10px] text-text-muted">No negotiation history.</p>;
  return (
    <ol className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
      {events.map((event) => (
        <li key={event.id} className="flex flex-wrap justify-between gap-2 text-[10px]">
          <span className="text-ink">
            {event.actor_name || (event.actor_role === "operator" ? "Operator" : "Customer")} · {event.action}
            {event.amount_ksh != null ? ` · ${formatKsh(event.amount_ksh)}` : ""}
          </span>
          <time className="text-text-muted" dateTime={event.created_at}>{new Date(event.created_at).toLocaleString()}</time>
        </li>
      ))}
    </ol>
  );
}

function formatKsh(value: number | null | undefined) {
  return `KSh ${Number(value || 0).toLocaleString("en-KE")}`;
}

function formatDuration(seconds: number | null) {
  if (!seconds) return "Duration unavailable";
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `About ${minutes} min` : `About ${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { StatusBadge } from "@/admin/components/MetricCard";

export function TripsManagement() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "trips"],
    queryFn: () => adminApi.trips(),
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
    </div>
  );
}

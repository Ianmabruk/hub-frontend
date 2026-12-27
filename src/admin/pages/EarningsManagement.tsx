import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { MetricCard, StatusBadge } from "@/admin/components/MetricCard";

export function EarningsManagement() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "earnings"],
    queryFn: () => adminApi.earnings(),
  });
  const items = (data?.items || [] || []).map((e: any) => e);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  const total = items.reduce((acc, e) => acc + (e.net_amount_cents ?? 0), 0);
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Earnings Management</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <MetricCard title="Gross" value={`$${(items.reduce((a, e) => a + (e.gross_amount_cents ?? 0), 0) / 100).toFixed(2)}`} />
        <MetricCard title="Deductions" value={`$${(items.reduce((a, e) => a + (e.deduction_amount_cents ?? 0), 0) / 100).toFixed(2)}`} />
        <MetricCard title="Net paid" value={`$${(total / 100).toFixed(2)}`} />
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Driver</th>
              <th className="p-3 text-text-muted font-medium">Type</th>
              <th className="p-3 text-text-muted font-medium">Gross</th>
              <th className="p-3 text-text-muted font-medium">Net</th>
              <th className="p-3 text-text-muted font-medium">Status</th>
              <th className="p-3 text-text-muted font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((e: any) => (
              <tr key={e.id} className="border-b border-border-subtle">
                <td className="p-3 text-ink">Driver {e.driver_id}</td>
                <td className="p-3 text-ink">{e.earning_type}</td>
                <td className="p-3 text-ink">${((e.gross_amount_cents ?? 0) / 100).toFixed(2)}</td>
                <td className="p-3 text-ink">${((e.net_amount_cents ?? 0) / 100).toFixed(2)}</td>
                <td className="p-3"><StatusBadge status={e.payment_status} /></td>
                <td className="p-3 text-text-muted">{new Date(e.created_at).toLocaleDateString()}</td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="p-4 text-center text-text-muted">No earnings records.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

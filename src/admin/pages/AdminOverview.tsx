import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { MetricCard } from "@/admin/components/MetricCard";
import { StatusBadge } from "@/admin/components/MetricCard";

export function AdminOverview() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => adminApi.overview(),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 p-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-card bg-surface animate-pulse-soft" />
        ))}
      </div>
    );
  }
  if (error) {
    return <div className="p-4 text-text-muted text-sm">Failed to load overview.</div>;
  }
  const o = data.data || data;

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-6">Admin Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <MetricCard title="Total drivers" value={o?.total_drivers ?? 0} subtitle="Registered" />
        <MetricCard title="Approved" value={o?.approved_drivers ?? 0} trend="+active" />
        <MetricCard title="Pending" value={o?.pending_verification ?? 0} />
        <MetricCard title="Suspended" value={o?.suspended_drivers ?? 0} />
        <MetricCard title="Active drivers" value={o?.active_drivers ?? 0} subtitle="Online now" />
        <MetricCard title="Total trips" value={o?.total_trips ?? 0} />
        <MetricCard title="Completed" value={o?.completed_trips ?? 0} trend="+done" />
        <MetricCard title="Cancelled" value={o?.cancelled_trips ?? 0} />
        <MetricCard title="Driver earnings" value={`$${((o?.total_driver_earnings_cents ?? 0) / 100).toFixed(0)}`} subtitle="Net" />
        <MetricCard title="Quests" value={o?.total_quests ?? 0} subtitle="Defined" />
        <MetricCard title="Published quests" value={o?.published_quests ?? 0} />
        <MetricCard title="Status" value={<StatusBadge status="operational" />} subtitle="System ok" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-ink mb-3">Recent activity</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-text-secondary"><span className="w-2 h-2 rounded-full bg-brand-primary" /> Driver approved</div>
            <div className="flex items-center gap-2 text-text-secondary"><span className="w-2 h-2 rounded-full bg-brand-primary" /> Quest published</div>
            <div className="flex items-center gap-2 text-text-secondary"><span className="w-2 h-2 rounded-full bg-brand-primary" /> Earnings settled</div>
          </div>
        </div>
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-ink mb-3">Platform performance</h3>
          <div className="text-xs text-text-muted">Trip completion rate: <span className="text-ink font-semibold">{(o?.total_trips ? Math.round((o.completed_trips / o.total_trips) * 100) : 0)}%</span></div>
          <div className="text-xs text-text-muted mt-1">Cancellation rate: <span className="text-ink font-semibold">{o?.total_trips ? Math.round((o.cancelled_trips / o.total_trips) * 100) : 0}%</span></div>
        </div>
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-ink mb-3">Quest participation</h3>
          <div className="text-xs text-text-muted">{o?.published_quests ?? 0} quests live for drivers</div>
        </div>
      </div>
    </div>
  );
}

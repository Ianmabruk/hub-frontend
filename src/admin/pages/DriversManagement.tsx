import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { StatusBadge, ConfirmDialog } from "@/admin/components/MetricCard";

export function DriversManagement() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "drivers"],
    queryFn: () => adminApi.drivers(),
  });
  const qc = useQueryClient();
  const [confirm, setConfirm] = React.useState<{ id: number; action: string } | null>(null);
  const items = (data?.items || []).map((d: any) => d);

  const approve = useMutation({
    mutationFn: (id: number) => adminApi.approveDriver(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "drivers"] }); setConfirm(null); },
  });
  const reject = useMutation({
    mutationFn: (id: number) => adminApi.rejectDriver(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "drivers"] }); setConfirm(null); },
  });
  const suspend = useMutation({
    mutationFn: (id: number) => adminApi.suspendDriver(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "drivers"] }); setConfirm(null); },
  });

  if (isLoading) {
    return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-ink">Driver Management</h1>
        <div className="flex gap-2">
          <input className="input-field w-48" placeholder="Search drivers…" />
          <select className="input-field" defaultValue="all">
            <option>All status</option>
            <option>pending</option>
            <option>approved</option>
            <option>suspended</option>
          </select>
        </div>
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Driver</th>
              <th className="p-3 text-text-muted font-medium">Status</th>
              <th className="p-3 text-text-muted font-medium">Trips</th>
              <th className="p-3 text-text-muted font-medium">Earnings</th>
              <th className="p-3 text-text-muted font-medium">Joined</th>
              <th className="p-3 text-text-muted font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((d: any) => (
              <tr key={d.id} className="border-b border-border-subtle hover:bg-surface/50 transition">
                <td className="p-3">
                  <div className="font-medium text-ink">{d.full_name}</div>
                  <div className="text-xs text-text-muted">{d.user?.email}</div>
                </td>
                <td className="p-3"><StatusBadge status={d.verification_status} /></td>
                <td className="p-3 text-ink">{d.total_trips ?? 0}</td>
                <td className="p-3 text-ink">${((d.total_earnings_cents ?? 0) / 100).toFixed(2)}</td>
                <td className="p-3 text-text-muted">{new Date(d.created_at).toLocaleDateString()}</td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <button onClick={() => approve.mutate(d.id)} disabled={approve.isPending} className="px-2 py-1 rounded-md text-[10px] font-semibold bg-success/10 text-success hover:bg-success/20 transition">Approve</button>
                    <button onClick={() => setConfirm({ id: d.id, action: "reject" })} disabled={reject.isPending} className="px-2 py-1 rounded-md text-[10px] font-semibold bg-danger-delta/10 text-danger-delta hover:bg-danger-delta/20 transition">Reject</button>
                    <button onClick={() => setConfirm({ id: d.id, action: "suspend" })} disabled={suspend.isPending} className="px-2 py-1 rounded-md text-[10px] font-semibold bg-text-secondary/10 text-text-secondary hover:bg-text-secondary/20 transition">Suspend</button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="p-4 text-center text-text-muted">No drivers found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={!!confirm}
        onConfirm={() => {
          if (confirm?.action === "reject") reject.mutate(confirm.id);
          if (confirm?.action === "suspend") suspend.mutate(confirm.id);
        }}
        onCancel={() => setConfirm(null)}
        title={`Confirm ${confirm?.action}`}
      >
        Are you sure you want to {confirm?.action} this driver?
      </ConfirmDialog>
    </div>
  );
}

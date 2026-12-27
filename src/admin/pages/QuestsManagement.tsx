import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { StatusBadge } from "@/admin/components/MetricCard";

export function QuestsManagement() {
  const [title, setTitle] = useState("");
  const [reward, setReward] = useState("");
  const [status] = useState("published");
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin", "quests"],
    queryFn: () => adminApi.quests(),
  });
  const qc = useQueryClient();
  const create = useMutation({
    mutationFn: () => adminApi.createQuest({ title, reward_amount_cents: Number(reward) || 0, publication_status: status }),
    onSuccess: () => { setTitle(""); setReward(""); qc.invalidateQueries({ queryKey: ["admin", "quests"] }); refetch(); },
  });
  const remove = useMutation({
    mutationFn: (id: number) => adminApi.deleteQuest(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "quests"] }); refetch(); },
  });
  const items = (data?.items || [] || []).map((q: any) => q);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-ink">Quests Management</h1>
      </div>
      <div className="glass-card p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="col-span-1 md:col-span-2">
          <label className="block text-xs text-text-muted mb-1">Quest title</label>
          <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Complete 5 trips" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Reward (cents)</label>
          <input className="input-field" type="number" value={reward} onChange={(e) => setReward(e.target.value)} />
        </div>
        <div className="flex items-end">
          <button onClick={() => create.mutate()} disabled={create.isPending || !title} className="w-full brand-btn py-3">Create quest</button>
        </div>
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Quest</th>
              <th className="p-3 text-text-muted font-medium">Reward</th>
              <th className="p-3 text-text-muted font-medium">Status</th>
              <th className="p-3 text-text-muted font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((q: any) => (
              <tr key={q.id} className="border-b border-border-subtle">
                <td className="p-3">
                  <div className="font-medium text-ink">{q.title}</div>
                  <div className="text-xs text-text-muted">{q.requirements || ""}</div>
                </td>
                <td className="p-3 text-ink">${((q.reward_amount_cents ?? 0) / 100).toFixed(2)}</td>
                <td className="p-3"><StatusBadge status={q.publication_status} /></td>
                <td className="p-3">
                  <button onClick={() => remove.mutate(q.id)} disabled={remove.isPending} className="text-[10px] font-semibold text-danger-delta hover:underline">Delete</button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="p-4 text-center text-text-muted">No quests.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

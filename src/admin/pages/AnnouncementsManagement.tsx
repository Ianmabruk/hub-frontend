import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { StatusBadge } from "@/admin/components/MetricCard";

export function AnnouncementsManagement() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("published");
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin", "announcements"],
    queryFn: () => adminApi.announcements(),
  });
  const qc = useQueryClient();
  const create = useMutation({
    mutationFn: () => adminApi.createAnnouncement({ title, body, status }),
    onSuccess: () => { setTitle(""); setBody(""); qc.invalidateQueries({ queryKey: ["admin", "announcements"] }); refetch(); },
  });
  const items = (data?.items || [] || []).map((a: any) => a);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Announcements Management</h1>
      <div className="glass-card p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="col-span-1 md:col-span-2">
          <label className="block text-xs text-text-muted mb-1">Title</label>
          <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="col-span-1 md:col-span-2">
          <label className="block text-xs text-text-muted mb-1">Body</label>
          <input className="input-field" value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Status</label>
          <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>published</option><option>draft</option><option>archived</option>
          </select>
        </div>
        <div className="flex items-end col-span-1 md:col-span-1">
          <button onClick={() => create.mutate()} disabled={create.isPending || !title} className="w-full brand-btn py-3">Publish</button>
        </div>
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Announcement</th>
              <th className="p-3 text-text-muted font-medium">Status</th>
              <th className="p-3 text-text-muted font-medium">Audience</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((a: any) => (
              <tr key={a.id} className="border-b border-border-subtle">
                <td className="p-3 font-medium text-ink">{a.title}</td>
                <td className="p-3"><StatusBadge status={a.status} /></td>
                <td className="p-3 text-text-muted">{a.target_audience}</td>
              </tr>
            )) : (
              <tr><td colSpan={3} className="p-4 text-center text-text-muted">No announcements.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

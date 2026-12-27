import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";

export function AuditLogs() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "audit-logs"],
    queryFn: () => adminApi.auditLogs(),
  });
  const items = (data?.items || [] || []).map((a: any) => a);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Audit Logs</h1>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Admin</th>
              <th className="p-3 text-text-muted font-medium">Action</th>
              <th className="p-3 text-text-muted font-medium">Target</th>
              <th className="p-3 text-text-muted font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((a: any) => (
              <tr key={a.id} className="border-b border-border-subtle">
                <td className="p-3 text-ink text-sm">{a.admin_email || "system"}</td>
                <td className="p-3 text-ink text-sm">{a.action}</td>
                <td className="p-3 text-text-muted text-sm">{a.target_type} #{a.target_id}</td>
                <td className="p-3 text-text-muted">{new Date(a.created_at).toLocaleString()}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="p-4 text-center text-text-muted">No audit logs.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

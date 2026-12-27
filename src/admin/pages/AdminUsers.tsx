import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/admin/api/adminApi";
import { StatusBadge } from "@/admin/components/MetricCard";

export function AdminUsers() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => adminApi.users(),
  });
  const items = (data?.items || [] || []).map((u: any) => u);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Admin Users</h1>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Email</th>
              <th className="p-3 text-text-muted font-medium">Role</th>
              <th className="p-3 text-text-muted font-medium">Status</th>
              <th className="p-3 text-text-muted font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((u: any) => (
              <tr key={u.id} className="border-b border-border-subtle">
                <td className="p-3 font-medium text-ink">{u.email}</td>
                <td className="p-3 text-ink text-sm">{u.role}</td>
                <td className="p-3"><StatusBadge status={u.account_status} /></td>
                <td className="p-3 text-text-muted">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="p-4 text-center text-text-muted">No admin users.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

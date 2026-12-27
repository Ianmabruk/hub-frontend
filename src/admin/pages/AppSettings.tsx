import { useQuery } from "@tanstack/react-query";
import { settingsApi } from "@/api/settings";

export function AppSettings() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => settingsApi.adminList(),
  });
  const items = (data || []).map((s: any) => s);
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Application Settings</h1>
      <p className="text-xs text-text-muted mb-4">Public settings are exposed to the driver app; sensitive server configuration is never returned.</p>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Key</th>
              <th className="p-3 text-text-muted font-medium">Value</th>
              <th className="p-3 text-text-muted font-medium">Public</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((s: any) => (
              <tr key={s.id} className="border-b border-border-subtle">
                <td className="p-3 font-medium text-ink">{s.setting_key}</td>
                <td className="p-3 text-text-muted truncate max-w-xs">{s.setting_value}</td>
                <td className="p-3">{s.is_public ? <span className="text-xs text-success font-semibold">Yes</span> : <span className="text-xs text-text-muted">No</span>}</td>
              </tr>
            )) : (
              <tr><td colSpan={3} className="p-4 text-center text-text-muted">No settings.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

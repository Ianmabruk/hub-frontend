import { useQuery } from "@tanstack/react-query";
import { integrationsApi } from "@/api/settings";
import type { IntegrationStatus } from "@/types";

export function IntegrationsSettings() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "integrations"],
    queryFn: () => integrationsApi.status(),
  });
  if (isLoading) return <div className="p-4"><div className="h-8 w-48 rounded-md bg-surface animate-pulse-soft" /></div>;
  if (error) return <div role="alert" className="p-4 text-sm text-danger-delta">Unable to load integration status. {error.message}</div>;
  const status = data;
  const rows: { name: string; key: keyof IntegrationStatus }[] = [
    { name: "Google Maps", key: "google_maps" },
    { name: "Cloudinary", key: "cloudinary" },
    { name: "Email provider", key: "email" },
    { name: "Push notifications", key: "push_notifications" },
    { name: "Payment provider", key: "payment_provider" },
  ];
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">Integrations Management</h1>
      <p className="text-xs text-text-muted mb-4">Actual credentials remain in backend/.env and are never exposed to the frontend.</p>
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle bg-surface">
              <th className="p-3 text-text-muted font-medium">Integration</th>
              <th className="p-3 text-text-muted font-medium">Configuration</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const configured = status?.[r.key]?.configured ?? false;
              return (
                <tr key={r.name} className="border-b border-border-subtle">
                  <td className="p-3 font-medium text-ink">{r.name}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-pill text-xs font-semibold ${configured ? "bg-success/10 text-success" : "bg-text-muted/10 text-text-muted"}`}>
                      {configured ? "Configured" : "Not configured"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

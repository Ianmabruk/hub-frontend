export function MetricCard({ title, value, subtitle, trend }: { title: string; value: React.ReactNode; subtitle?: string; trend?: string }) {
  return (
    <div className="p-4 rounded-card border border-border-subtle bg-app">
      <p className="text-xs text-text-muted">{title}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="text-2xl font-bold text-ink">{value}</span>
        {trend && <span className="text-xs font-medium text-success">{trend}</span>}
      </div>
      {subtitle && <p className="text-xs text-text-muted mt-1">{subtitle}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    approved: "bg-success/10 text-success",
    pending: "bg-text-secondary/10 text-text-secondary",
    incomplete: "bg-text-muted/10 text-text-muted",
    pending_verification: "bg-text-secondary/10 text-text-secondary",
    rejected: "bg-danger-delta/10 text-danger-delta",
    suspended: "bg-danger-delta/10 text-danger-delta",
    online: "bg-success/10 text-success",
    offline: "bg-text-muted/10 text-text-muted",
    busy: "bg-text-secondary/10 text-text-secondary",
    published: "bg-success/10 text-success",
    draft: "bg-text-muted/10 text-text-muted",
    paused: "bg-text-secondary/10 text-text-secondary",
    expired: "bg-danger-delta/10 text-danger-delta",
    archived: "bg-text-muted/10 text-text-muted",
    completed: "bg-success/10 text-success",
    active: "bg-brand-primary/10 text-brand-primary",
  };
  return (
    <span className={`px-2 py-1 rounded-pill text-xs font-semibold ${colors[status] || "bg-border-subtle text-text-muted"}`}>
      {status}
    </span>
  );
}

export function ConfirmDialog({ open, onConfirm, onCancel, title, children }: { open: boolean; onConfirm: () => void; onCancel: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="bg-app rounded-card border border-border-subtle p-6 w-full max-w-md shadow-frame">
        <h3 className="text-lg font-bold text-ink mb-2">{title}</h3>
        <p className="text-text-secondary text-sm mb-6">{children}</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2 rounded-card border border-border-subtle text-text-muted hover:bg-surface transition">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-2 rounded-card bg-brand-primary text-ink font-semibold hover:bg-brand-primary-hover transition">Confirm</button>
        </div>
      </div>
    </div>
  );
}

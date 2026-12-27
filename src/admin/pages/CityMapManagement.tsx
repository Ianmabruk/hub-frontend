export function CityMapManagement() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-ink mb-4">City Map Management</h1>
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-brand-primary" />
          <span className="text-sm font-medium text-ink">Offline SVG map</span>
        </div>
        <p className="text-xs text-text-muted">The driver app uses a locally generated SVG street-grid map that works without external API keys. Google Maps is an optional integration configured in Integrations settings.</p>
        <div className="mt-4 p-3 rounded-card border border-border-subtle bg-surface">
          <p className="text-xs font-semibold text-ink mb-1">Default viewport</p>
          <p className="text-xs text-text-muted">Downtown grid (320×520) with honeycomb surge overlay</p>
        </div>
      </div>
    </div>
  );
}

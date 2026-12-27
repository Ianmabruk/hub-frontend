import { MapPin, Layers, Truck, Target } from "lucide-react";

const WIDTH = 320;
const HEIGHT = 520;

export function CityMapBackdrop({ className = "" }: { className?: string }) {
  const streets = [
    { x1: 0, y1: 80, x2: WIDTH, y2: 80 },
    { x1: 0, y1: 220, x2: WIDTH, y2: 220 },
    { x1: 0, y1: 360, x2: WIDTH, y2: 360 },
    { x1: 90, y1: 0, x2: 90, y2: HEIGHT },
    { x1: 200, y1: 0, x2: 200, y2: HEIGHT },
    { x1: 260, y1: 0, x2: 260, y2: HEIGHT },
  ];

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[var(--bg-surface)] ${className}`}>
      <svg width={WIDTH} height={HEIGHT} className="absolute inset-0 w-full h-full">
        <defs>
          <pattern id="honey" x="0" y="0" width="40" height="35" patternUnits="userSpaceOnUse">
            <path d="M20 0 L40 17.5 L40 35 L20 35 L0 35 L0 17.5 Z" fill="#F4A62A" fillOpacity="0.06" stroke="#E59412" strokeWidth="0.5" strokeOpacity="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#honey)" />
        {streets.map((s, i) => (
          <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#D9DCE3" strokeWidth={4} strokeLinecap="round" />
        ))}
        <line x1={160} y1={140} x2={250} y2={260} stroke="var(--brand-primary)" strokeWidth={3} strokeLinecap="round" strokeDasharray="6,4" />
        <circle cx={220} cy={250} r={7} fill="#F5A623" className="animate-taxi-bob" />
        <circle cx={220} cy={250} r={11} stroke="#F5A623" strokeWidth="2" fill="none" className="animate-pulse-soft" />
      </svg>
      <div className="absolute inset-0 flex items-end justify-end p-4 pointer-events-none">
        <div className="bg-app/90 backdrop-blur border border-border-subtle rounded-card px-3 py-2 shadow-card flex items-center gap-2">
          <MapPin size={16} className="text-brand-primary" />
          <span className="text-xs font-semibold text-ink">Downtown</span>
        </div>
      </div>
      <div className="absolute top-4 left-4 flex gap-1">
        {[Layers, Truck, Target].map((Icon, i) => (
          <button
            key={i}
            className="w-8 h-8 rounded-full bg-app border border-border-subtle flex items-center justify-center shadow-card hover:bg-surface transition"
            title="Map layer"
          >
            <Icon size={14} className="text-secondary" />
          </button>
        ))}
      </div>
    </div>
  );
}

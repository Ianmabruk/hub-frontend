import React, { useEffect, useMemo, useState } from "react";

const VEHICLE_CONFIG = {
  truck: { label: "Truck", maxWeightKg: 20000, maxSlots: 12, cols: 4, rows: 3 },
  van: { label: "Van", maxWeightKg: 1500, maxSlots: 9, cols: 3, rows: 3 },
  motorbike: { label: "Motorbike", maxWeightKg: 30, maxSlots: 4, cols: 2, rows: 2 },
  bicycle: { label: "Bicycle", maxWeightKg: 15, maxSlots: 2, cols: 2, rows: 1 },
};

export default function CargoLoadReveal({
  vehicleType = "truck",
  orderId = "DH-1048",
  customerName = "Customer",
  agreedPrice = 1200,
  currency = "KES",
  distanceKm = 12.4,
  etaMinutes = 28,
  pickupLabel = "Pickup",
  dropoffLabel = "Drop-off",
  items = [
    { id: 1, name: "Wide Euro pallet", qty: 4, weightKg: 420, dimensions: "120 × 100 cm" },
    { id: 2, name: "Fragile box", qty: 6, weightKg: 180, dimensions: "60 × 50 cm" },
  ],
  onStartTrip,
  onClose,
}) {
  const config = VEHICLE_CONFIG[vehicleType] || VEHICLE_CONFIG.truck;
  const totalQty = useMemo(() => items.reduce((sum, item) => sum + Number(item.qty || 1), 0), [items]);
  const totalWeight = useMemo(() => items.reduce((sum, item) => sum + Number(item.weightKg || 0), 0), [items]);
  const targetPercent = Math.min(
    100,
    Math.max(12, Math.round((totalWeight / config.maxWeightKg) * 100) || Math.round((totalQty / config.maxSlots) * 100)),
  );
  const filledSlots = Math.min(config.maxSlots, Math.max(1, Math.round((targetPercent / 100) * config.maxSlots)));
  const freePercent = 100 - targetPercent;
  const [driveIn, setDriveIn] = useState(false);
  const [xrayOpen, setXrayOpen] = useState(false);
  const [visibleBoxes, setVisibleBoxes] = useState(0);
  const [displayPercent, setDisplayPercent] = useState(0);
  const [routeProgress, setRouteProgress] = useState(0);

  useEffect(() => {
    setDriveIn(false);
    setXrayOpen(false);
    setVisibleBoxes(0);
    setDisplayPercent(0);
    setRouteProgress(0);

    const driveTimer = setTimeout(() => setDriveIn(true), 80);
    let boxInterval;
    let countInterval;
    const revealTimer = setTimeout(() => {
      setXrayOpen(true);
      boxInterval = setInterval(() => {
        setVisibleBoxes((previous) => {
          if (previous >= filledSlots) {
            clearInterval(boxInterval);
            return previous;
          }
          return previous + 1;
        });
      }, 180);

      let step = 0;
      const totalSteps = 30;
      countInterval = setInterval(() => {
        step += 1;
        const ratio = Math.min(1, step / totalSteps);
        setDisplayPercent(Math.round(targetPercent * ratio));
        setRouteProgress(Math.round(100 * ratio));
        if (step >= totalSteps) clearInterval(countInterval);
      }, 45);
    }, 750);

    return () => {
      clearTimeout(driveTimer);
      clearTimeout(revealTimer);
      clearInterval(boxInterval);
      clearInterval(countInterval);
    };
  }, [vehicleType, filledSlots, targetPercent]);

  const section1Pct = Math.min(100, Math.round(targetPercent * 0.88));
  const section2Pct = Math.min(100, Math.round(targetPercent * 1.12));

  const renderCargoBoxes = (bx, by, bw, bh) => {
    const pad = 6;
    const gap = 4;
    const cellW = (bw - pad * 2 - gap * (config.cols - 1)) / config.cols;
    const cellH = (bh - pad * 2 - gap * (config.rows - 1)) / config.rows;
    const boxes = [];

    for (let index = 0; index < config.maxSlots; index += 1) {
      if (index >= filledSlots) continue;
      const col = index % config.cols;
      const row = Math.floor(index / config.cols);
      const x = bx + pad + col * (cellW + gap);
      const y = by + bh - pad - (row + 1) * cellH - row * gap;
      const isShown = index < visibleBoxes;

      boxes.push(
        <g
          key={index}
          style={{
            opacity: isShown ? 1 : 0,
            transform: isShown ? "translateY(0px)" : "translateY(-18px)",
            transition: "all 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <rect x={x} y={y} width={cellW} height={cellH} rx={3} fill="#D99B66" stroke="#8C5A2B" strokeWidth={1.2} />
          <line x1={x} y1={y + cellH * 0.28} x2={x + cellW} y2={y + cellH * 0.28} stroke="#B97B47" strokeWidth={1.2} />
          <rect x={x + cellW * 0.42} y={y + 2} width={cellW * 0.16} height={cellH * 0.26} fill="#F2D2A9" opacity={0.85} />
        </g>,
      );
    }
    return boxes;
  };

  const renderFreeSpace = (x, y, width, height, rx = 0) => (
    freePercent > 0 && (
      <g opacity={xrayOpen ? 1 : 0} style={{ transition: "opacity 0.5s ease" }}>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={rx}
          fill="rgba(255,255,255,0.08)"
          stroke="#FDBA74"
          strokeDasharray="6 4"
          strokeWidth={1.5}
        />
        <text
          x={x + width / 2}
          y={y + height / 2 + 4}
          textAnchor="middle"
          textLength={Math.max(12, width - 4)}
          lengthAdjust="spacingAndGlyphs"
          fill="#FFFFFF"
          fontSize="13"
          fontWeight="700"
        >
          {freePercent}% free
        </text>
      </g>
    )
  );

  return (
    <div style={{ background: "#FFFFFF", borderRadius: 20, border: "1px solid #E2E8F0", padding: 20, fontFamily: "Inter, system-ui, sans-serif", color: "#0F172A", maxWidth: 1120, margin: "0 auto" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#F97316", textTransform: "uppercase", letterSpacing: 1 }}>
            Deal Confirmed · Order #{orderId}
          </div>
          <h2 style={{ margin: "2px 0 0", fontSize: 24, fontWeight: 800 }}>{config.label} Load View</h2>
          <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>
            Agreed Price: <strong style={{ color: "#0F172A" }}>{currency} {Number(agreedPrice).toLocaleString()}</strong>
            {" · "}Weight: {totalWeight} kg / {config.maxWeightKg} kg
          </div>
        </div>
        <div style={{ minWidth: 200 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
            <span style={{ fontSize: 24, fontWeight: 800, color: "#0F172A" }}>{displayPercent}%</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#64748B" }}>Loaded</span>
          </div>
          <div style={{ height: 8, background: "#E2E8F0", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${displayPercent}%`, background: "#F97316", borderRadius: 99, transition: "width 0.12s linear" }} />
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 16 }}>
        <div style={{ background: "#FFFFFF", borderRadius: 16, border: "1px solid #E2E8F0", padding: 16, overflow: "hidden" }}>
          <div style={{ background: "linear-gradient(180deg, #FFF7ED 0%, #FFFFFF 70%, #F1F5F9 100%)", borderRadius: 12, padding: "18px 12px 10px", overflow: "hidden" }}>
            <div style={{ transform: driveIn ? "translateX(0%)" : "translateX(-28%)", opacity: driveIn ? 1 : 0, transition: "all 0.85s cubic-bezier(0.22, 1, 0.36, 1)" }}>
              {vehicleType === "truck" && (
                <svg viewBox="0 0 640 210" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Truck cargo loading illustration">
                  <ellipse cx="320" cy="186" rx="285" ry="10" fill="rgba(15,23,42,0.12)" />
                  <path d="M40 165 L40 95 Q42 78 62 72 L118 68 L138 68 L138 165 Z" fill="#1E293B" />
                  <path d="M52 104 L108 104 L108 78 L64 81 Q54 84 52 104 Z" fill="#94A3B8" opacity="0.85" />
                  <rect x="44" y="138" width="18" height="10" rx="2" fill="#F97316" />
                  <rect x="138" y="152" width="445" height="14" rx="4" fill="#334155" />
                  <rect x="150" y="34" width="435" height="118" rx="6" fill="#431407" stroke="#EA580C" strokeWidth="3" />
                  {renderCargoBoxes(154, 38, 427, 110)}
                  {renderFreeSpace(154 + (427 * targetPercent) / 100, 38, (427 * freePercent) / 100, 110, 2)}
                  <rect x="150" y="34" width="435" height="118" rx="6" fill="#F97316" style={{ opacity: xrayOpen ? 0.14 : 0.96, transition: "opacity 0.8s ease", pointerEvents: "none" }} />
                  {[92, 198, 470, 528].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy="170" r="21" fill="#0F172A" />
                      <circle cx={cx} cy="170" r="10" fill="#CBD5E1" />
                    </g>
                  ))}
                </svg>
              )}

              {vehicleType === "van" && (
                <svg viewBox="0 0 560 200" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Van cargo loading illustration">
                  <ellipse cx="280" cy="178" rx="220" ry="9" fill="rgba(15,23,42,0.12)" />
                  <path d="M80 158 L80 108 L138 66 L195 66 L195 158 Z" fill="#1E293B" />
                  <path d="M98 106 L142 74 L182 74 L182 106 Z" fill="#94A3B8" opacity="0.85" />
                  <rect x="195" y="48" width="285" height="110" rx="10" fill="#431407" stroke="#EA580C" strokeWidth="3" />
                  {renderCargoBoxes(200, 53, 275, 100)}
                  {renderFreeSpace(200 + (275 * targetPercent) / 100, 53, (275 * freePercent) / 100, 100, 2)}
                  <rect x="195" y="48" width="285" height="110" rx="10" fill="#F97316" style={{ opacity: xrayOpen ? 0.14 : 0.96, transition: "opacity 0.8s ease", pointerEvents: "none" }} />
                  {[142, 415].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy="160" r="21" fill="#0F172A" />
                      <circle cx={cx} cy="160" r="9" fill="#CBD5E1" />
                    </g>
                  ))}
                </svg>
              )}

              {vehicleType === "motorbike" && (
                <svg viewBox="0 0 460 190" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Motorbike cargo loading illustration">
                  <ellipse cx="230" cy="172" rx="145" ry="8" fill="rgba(15,23,42,0.12)" />
                  <rect x="255" y="44" width="128" height="82" rx="10" fill="#431407" stroke="#EA580C" strokeWidth="3" />
                  {renderCargoBoxes(260, 49, 118, 72)}
                  {renderFreeSpace(260 + (118 * targetPercent) / 100, 49, (118 * freePercent) / 100, 72, 2)}
                  <rect x="255" y="44" width="128" height="82" rx="10" fill="#F97316" style={{ opacity: xrayOpen ? 0.14 : 0.96, transition: "opacity 0.8s ease", pointerEvents: "none" }} />
                  <path d="M122 146 L172 98 L242 98 L272 136 L205 146 Z" fill="#1E293B" />
                  <rect x="188" y="88" width="66" height="14" rx="6" fill="#0F172A" />
                  <line x1="122" y1="146" x2="155" y2="66" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
                  <circle cx="155" cy="64" r="6" fill="#F97316" />
                  {[122, 305].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy="146" r="24" fill="#0F172A" />
                      <circle cx={cx} cy="146" r="11" fill="#CBD5E1" />
                    </g>
                  ))}
                </svg>
              )}
              {vehicleType === "bicycle" && (
                <svg viewBox="0 0 420 190" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Bicycle cargo loading illustration">
                  <ellipse cx="210" cy="172" rx="145" ry="8" fill="rgba(15,23,42,0.12)" />
                  <rect x="62" y="38" width="116" height="76" rx="8" fill="#431407" stroke="#EA580C" strokeWidth="3" />
                  {renderCargoBoxes(67, 43, 106, 66)}
                  {renderFreeSpace(67 + (106 * targetPercent) / 100, 43, (106 * freePercent) / 100, 66, 2)}
                  <rect x="62" y="38" width="116" height="76" rx="8" fill="#F97316" style={{ opacity: xrayOpen ? 0.14 : 0.96, transition: "opacity 0.8s ease", pointerEvents: "none" }} />
                  {[104, 306].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy="150" r="24" fill="#0F172A" />
                      <circle cx={cx} cy="150" r="11" fill="#CBD5E1" />
                    </g>
                  ))}
                  <path d="M104 150 164 92 211 150 104 150 155 150 164 92 206 92 211 150 276 150M206 92 229 85m-74 65-18-52" fill="none" stroke="#334155" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M143 91h42m21 0h31" fill="none" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
                </svg>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
            <div style={{ background: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#9A3412" }}>Section 1 (Front)</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#F97316", marginTop: 2 }}>{section1Pct}%</div>
              <div style={{ fontSize: 12, color: "#64748B" }}>{Math.round(totalWeight * 0.45)} kg loaded</div>
            </div>
            <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#334155" }}>Section 2 (Rear)</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A", marginTop: 2 }}>{section2Pct}%</div>
              <div style={{ fontSize: 12, color: "#64748B" }}>{Math.round(totalWeight * 0.55)} kg loaded</div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ background: "#FFFFFF", color: "#0F172A", border: "1px solid #E2E8F0", borderRadius: 16, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#C2410C" }}>LIVE ROUTE</span>
              <span style={{ fontSize: 12, color: "#15803D", fontWeight: 700 }}>● Ready to Dispatch</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{distanceKm} km</div>
              <div style={{ fontSize: 13, color: "#64748B" }}>ETA {etaMinutes} min</div>
            </div>
            <div style={{ position: "relative", height: 6, background: "#E2E8F0", borderRadius: 99, marginBottom: 8 }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${routeProgress}%`, background: "#F97316", borderRadius: 99, transition: "width 0.1s linear" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748B" }}>
              <span>{pickupLabel}</span>
              <span>{dropoffLabel}</span>
            </div>
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #E2E8F0", fontSize: 13 }}>
              Customer: <strong>{customerName}</strong>
            </div>
          </div>

          <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 16, padding: 16, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>Added Loads ({totalQty})</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {items.map((item) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#F8FAFC", borderRadius: 10, border: "1px solid #E2E8F0" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>{item.dimensions} · {item.weightKg} kg</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#F97316" }}>× {item.qty}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
        {onClose && (
          <button type="button" onClick={onClose} style={{ padding: "10px 18px", borderRadius: 10, border: "1px solid #CBD5E1", background: "#FFFFFF", fontWeight: 700, cursor: "pointer" }}>
            Back to Dashboard
          </button>
        )}
        <button type="button" onClick={onStartTrip} style={{ padding: "10px 22px", borderRadius: 10, border: "none", background: "#F97316", color: "#FFFFFF", fontWeight: 800, cursor: "pointer" }}>
          Start Trip Now →
        </button>
      </div>
    </div>
  );
}

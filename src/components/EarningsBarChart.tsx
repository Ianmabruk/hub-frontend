import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/types";

const RANGES = [
  { value: "day", label: "Today" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

type ChartPoint = { label: string; net_amount_cents: number };

export function EarningsBarChart({
  data,
  range = "day",
  onRangeChange,
}: {
  data: ChartPoint[];
  range?: string;
  onRangeChange?: (value: string) => void;
}) {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const total = useMemo(() => data.reduce((sum, point) => sum + point.net_amount_cents, 0), [data]);
  const selected = data.find((point) => point.label === selectedLabel);

  const selectBar = (entry: unknown) => {
    if (entry && typeof entry === "object" && "label" in entry) {
      const label = (entry as { label?: unknown }).label;
      if (typeof label === "string") setSelectedLabel(label);
    }
  };

  return (
    <section className="glass-card p-4" aria-label="Earnings chart">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#111315]">Earnings</h3>
          <p className="mt-0.5 text-[10px] text-[#9299A3]">Net earnings for this period</p>
        </div>
        <div className="flex rounded-full bg-[#F3F4F6] p-1">
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setSelectedLabel(null);
                onRangeChange?.(item.value);
              }}
              className={`rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition ${
                range === item.value ? "bg-white text-[#111315] shadow-sm" : "text-[#8E95A2] hover:text-[#111315]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-1 flex items-end justify-between">
        <p className="text-[27px] font-extrabold leading-none tracking-[-0.04em] text-[#111315]">{formatMoney(total)}</p>
        <p className="text-[10px] font-medium text-[#9299A3]">{data.length} data points</p>
      </div>

      <div className="relative h-[230px] w-full pt-2">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 12, right: 2, bottom: 0, left: -12 }} onClick={(event) => selectBar(event?.activePayload?.[0]?.payload)}>
              <CartesianGrid vertical={false} stroke="#ECEEF2" strokeDasharray="3 5" />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: "#9299A3" }} axisLine={false} tickLine={false} tickMargin={10} />
              <YAxis
                width={38}
                domain={[0, 30000]}
                ticks={[0, 10000, 20000, 30000]}
                tickFormatter={(value: number) => `$${value / 100}`}
                tick={{ fontSize: 9, fill: "#9299A3" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(245,166,35,0.07)" }}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as ChartPoint | undefined;
                  if (!active || !point) return null;
                  return (
                    <motion.div
                      layoutId="earningsTooltip"
                      initial={{ opacity: 0, y: 5, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="rounded-xl bg-[#1E2024] px-3 py-2 text-[10px] font-semibold text-white shadow-xl"
                    >
                      {point.label} · {formatMoney(point.net_amount_cents)}
                    </motion.div>
                  );
                }}
              />
              <Bar dataKey="net_amount_cents" radius={[5, 5, 2, 2]} maxBarSize={24} animationDuration={700} onClick={(entry) => selectBar(entry)}>
                {data.map((point) => (
                  <Cell
                    key={point.label}
                    fill={selectedLabel === point.label ? "#E59412" : "#F5A623"}
                    fillOpacity={selectedLabel && selectedLabel !== point.label ? 0.42 : 1}
                    cursor="pointer"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-[16px] bg-[#F8F9FB] text-center">
            <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#F5A623]/15 text-[#B7790B]">$</span>
            <p className="text-xs font-semibold text-[#414852]">No earnings in this period yet</p>
            <p className="mt-1 text-[10px] text-[#9299A3]">Your completed trips will show here.</p>
          </div>
        )}
      </div>

      {selected && (
        <motion.div
          layoutId="selectedEarning"
          className="mt-2 flex items-center justify-between rounded-xl bg-[#1E2024] px-3 py-2.5 text-white"
        >
          <span className="text-[10px] font-medium text-white/65">{selected.label}</span>
          <span className="text-sm font-bold">{formatMoney(selected.net_amount_cents)}</span>
        </motion.div>
      )}
    </section>
  );
}

import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, ChevronRight, Clock3, LogOut, MapPin, RefreshCw, ShieldCheck, Star, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CityMapCanvas } from "@/components/CityMapCanvas";
import { EarningsBarChart } from "@/components/EarningsBarChart";
import { ParcelBoxArt, RideCarArt } from "@/components/BrandIcons";
import { driverApi } from "@/api/driver";
import { formatMoney, type QuestWithProgress } from "@/types";

interface HomeDashboardScreenProps {
  onLogout: () => void;
}

const AVAILABILITY_LABELS = {
  online: "Online",
  offline: "Offline",
  busy: "On a trip",
} as const;

export function HomeDashboardScreen({ onLogout }: HomeDashboardScreenProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [chartRange, setChartRange] = useState("day");

  const dashboardQuery = useQuery({
    queryKey: ["driver", "dashboard"],
    queryFn: () => driverApi.dashboard(),
  });
  const questsQuery = useQuery({
    queryKey: ["driver", "quests"],
    queryFn: () => driverApi.quests(),
  });
  const chartQuery = useQuery({
    queryKey: ["driver", "earnings", "chart", chartRange],
    queryFn: () => driverApi.earningsChart(chartRange),
  });
  const dailyEarningsQuery = useQuery({
    queryKey: ["driver", "earnings", "chart", "day"],
    queryFn: () => driverApi.earningsChart("day"),
  });

  const availabilityMutation = useMutation({
    mutationFn: (status: "online" | "offline") => driverApi.setAvailability(status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver", "dashboard"] }),
  });
  const joinQuestMutation = useMutation({
    mutationFn: (questId: number) => driverApi.joinQuest(questId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver", "quests"] }),
  });

  const dashboard = dashboardQuery.data;
  const driver = dashboard?.driver;
  const summary = dashboard?.summary;
  const earningsToday = useMemo(
    () => dailyEarningsQuery.data?.data.reduce((sum, point) => sum + point.net_amount_cents, 0) ?? 0,
    [dailyEarningsQuery.data]
  );
  const firstName = driver?.full_name?.trim().split(/\s+/)[0] || "Driver";
  const isOnline = driver?.availability_status === "online";
  const isBusy = driver?.availability_status === "busy";

  if (dashboardQuery.isLoading) {
    return (
      <div className="flex min-h-[100svh] flex-col gap-4 bg-[#F8F9FB] px-4 pb-8 pt-6 md:px-8 md:pt-8">
        <div className="h-16 animate-pulse rounded-2xl bg-[#ECEEF2]" />
        <div className="h-48 animate-pulse rounded-[22px] bg-[#ECEEF2]" />
        <div className="h-28 animate-pulse rounded-[22px] bg-[#ECEEF2]" />
        <p className="text-center text-xs text-[#8E95A2]">Getting your dashboard ready…</p>
      </div>
    );
  }

  return (
    <main className="flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-[#F8F9FB]">
      <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 md:px-8 md:pb-5 md:pt-8">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#8E95A2]">{getGreeting()}, {firstName}</p>
          <h1 className="mt-0.5 text-[22px] font-extrabold leading-tight tracking-[-0.04em] text-[#111315]">Your dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ECEEF2] bg-white text-sm font-bold text-[#8B5C0B] shadow-[0_3px_10px_rgba(17,19,21,0.04)]">
            {getInitials(driver?.full_name)}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#8E95A2] transition hover:bg-white hover:text-[#111315]"
            aria-label="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <div className="app-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-24 md:px-8 md:pb-8">
        {dashboardQuery.error && (
          <div role="alert" className="mx-auto mb-4 flex max-w-[1600px] items-start gap-2 rounded-2xl border border-red-100 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span className="flex-1">Unable to refresh your dashboard. {dashboardQuery.error.message}</span>
            <button type="button" onClick={() => dashboardQuery.refetch()} className="font-semibold underline">Retry</button>
          </div>
        )}

        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        <section className="flex items-center justify-between rounded-[18px] border border-[#ECEEF2] bg-white px-3.5 py-3 shadow-[0_4px_16px_rgba(17,19,21,0.035)] lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <span className={`h-2.5 w-2.5 rounded-full ${isOnline ? "status-online bg-[#16A34A]" : "bg-[#9CA3AF]"}`} />
            <div>
              <p className="text-[10px] text-[#9299A3]">Your status</p>
              <p className="text-xs font-bold text-[#111315]">
                {AVAILABILITY_LABELS[driver?.availability_status || "offline"]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => availabilityMutation.mutate(isOnline ? "offline" : "online")}
            disabled={availabilityMutation.isPending || !driver || isBusy}
            className={`rounded-full px-4 py-2 text-[11px] font-bold transition disabled:opacity-60 ${
              isOnline ? "border border-[#ECEEF2] bg-white text-[#515965] hover:bg-[#F8F9FB]" : "bg-[#F5A623] text-[#111315] shadow-[0_5px_13px_rgba(245,166,35,0.22)] hover:bg-[#E59412]"
            }`}
          >
            {availabilityMutation.isPending ? "Updating…" : isBusy ? "On a trip" : isOnline ? "Go offline" : "Go online"}
          </button>
        </section>
        {availabilityMutation.error && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-[10px] text-red-700">
            {availabilityMutation.error.message}
          </p>
        )}

        <section className="overflow-hidden rounded-[22px] border border-[#ECEEF2] bg-white p-2 shadow-[0_8px_24px_rgba(17,19,21,0.05)] md:col-span-2 lg:col-span-8 lg:row-span-2">
          <div className="relative h-[190px] overflow-hidden rounded-[16px] md:h-[280px]">
            <CityMapCanvas className="h-full w-full" compact />
          </div>
          <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3">
            <div>
              <p className="text-xs font-bold text-[#111315]">The city is yours</p>
              <p className="mt-0.5 text-[10px] text-[#8E95A2]">Your driver map</p>
            </div>
            <button type="button" onClick={() => navigate("/drive")} className="flex h-9 items-center gap-1.5 rounded-full bg-[#F3F4F6] px-3 text-[10px] font-semibold text-[#414852] transition hover:bg-[#ECEEF2]">
              Explore <ArrowRight size={13} />
            </button>
          </div>
        </section>

        <section className="flex items-center justify-between gap-3 rounded-[20px] bg-[#1E2024] p-4 text-white shadow-[0_8px_22px_rgba(17,19,21,0.12)] lg:col-span-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-[#F5A623] text-[#111315]">
              <MapPin size={18} />
            </span>
            <div>
              <p className="text-xs font-bold">Ready for your next trip?</p>
              <p className="mt-1 max-w-[280px] text-[10px] leading-4 text-white/65">
                Go online when you’re ready to receive trip requests.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => availabilityMutation.mutate("online")}
            disabled={isOnline || isBusy || availabilityMutation.isPending || !driver}
            className="shrink-0 rounded-full bg-[#F5A623] px-3.5 py-2.5 text-[10px] font-bold text-[#111315] transition hover:bg-[#E59412] disabled:cursor-default disabled:opacity-60"
          >
            {isOnline ? "You’re online" : isBusy ? "On a trip" : "Go online"}
          </button>
        </section>

        <section className="md:col-span-2 lg:col-span-8">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div>
              <h2 className="text-sm font-extrabold text-[#111315]">Your earnings</h2>
              <p className="mt-0.5 text-[10px] text-[#8E95A2]">From your completed work</p>
            </div>
            <button type="button" onClick={() => chartQuery.refetch()} aria-label="Refresh earnings" className="flex h-8 w-8 items-center justify-center rounded-full text-[#8E95A2] transition hover:bg-white hover:text-[#111315]">
              <RefreshCw size={14} />
            </button>
          </div>
          {chartQuery.error ? (
            <div role="alert" className="glass-card p-4 text-xs text-red-700">
              Couldn’t load earnings. {chartQuery.error.message}
            </div>
          ) : chartQuery.isLoading ? (
            <div className="glass-card h-[300px] animate-pulse bg-white" />
          ) : (
            <EarningsBarChart
              data={chartQuery.data?.data || []}
              range={chartRange}
              onRangeChange={(nextRange) => setChartRange(nextRange)}
            />
          )}
        </section>

        <section className="grid grid-cols-3 gap-2 md:col-span-2 lg:col-span-4 lg:grid-cols-1 xl:grid-cols-3">
          <MetricTile
            label="Today"
            value={dailyEarningsQuery.isLoading ? "…" : dailyEarningsQuery.error ? "—" : formatMoney(earningsToday)}
            icon={<Wallet size={16} />}
          />
          <MetricTile label="Trips" value={summary?.completed_trips ?? 0} icon={<MapPin size={16} />} />
          <MetricTile label="Rating" value={driver?.rating == null ? "—" : driver.rating.toFixed(2)} icon={<Star size={16} />} />
        </section>

        <section className="md:col-span-2 lg:col-span-8">
          <div className="mb-2.5 flex items-end justify-between px-1">
            <div>
              <h2 className="text-sm font-extrabold text-[#111315]">Quests</h2>
              <p className="mt-0.5 text-[10px] text-[#8E95A2]">Extra goals, extra rewards</p>
            </div>
            <button type="button" onClick={() => navigate("/drive")} className="text-[10px] font-semibold text-[#A06C11]">View all</button>
          </div>
          {questsQuery.isLoading ? (
            <div className="h-24 animate-pulse rounded-[20px] bg-[#ECEEF2]" />
          ) : questsQuery.error ? (
            <div role="alert" className="glass-card p-4 text-xs text-red-700">Couldn’t load quests. {questsQuery.error.message}</div>
          ) : questsQuery.data?.length ? (
            <div className="space-y-2.5">
              {questsQuery.data.slice(0, 3).map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  isJoining={joinQuestMutation.isPending && joinQuestMutation.variables === quest.id}
                  onJoin={() => joinQuestMutation.mutate(quest.id)}
                />
              ))}
            </div>
          ) : (
            <div className="glass-card flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-[#8E95A2]"><Clock3 size={16} /></span>
              <div>
                <p className="text-xs font-semibold text-[#414852]">No active quests</p>
                <p className="mt-0.5 text-[10px] text-[#9299A3]">New goals will appear here when available.</p>
              </div>
            </div>
          )}
          {joinQuestMutation.error && <p role="alert" className="mt-2 text-[10px] text-red-700">{joinQuestMutation.error.message}</p>}
        </section>

        <section className="rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_8px_24px_rgba(17,19,21,0.04)] lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#111315]">Your standing</h2>
              <p className="mt-0.5 text-[10px] text-[#8E95A2]">Built one trip at a time</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF6E5] text-[#A06C11]"><ShieldCheck size={18} /></span>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#ECEEF2]">
            <StandingMetric label="Driver rating" value={driver?.rating == null ? "—" : `${driver.rating.toFixed(2)}★`} />
            <StandingMetric label="Completed trips" value={summary?.completed_trips ?? 0} />
            <StandingMetric label="Lifetime earned" value={formatMoney(summary?.total_earnings_cents)} />
          </div>
        </section>

        <section className="md:col-span-2 lg:col-span-8">
          <div className="mb-2.5 px-1">
            <h2 className="text-sm font-extrabold text-[#111315]">Ways to earn</h2>
            <p className="mt-0.5 text-[10px] text-[#8E95A2]">Choose the work that fits your day</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <EarnMethodCard
              title="Ride requests"
              description="Pick up nearby passengers"
              action="View trips"
              onClick={() => navigate("/drive")}
              art={<RideCarArt className="h-12 w-[94px]" />}
            />
            <EarnMethodCard
              title="Package delivery"
              description="Make local drop-offs"
              action="Learn more"
              onClick={() => navigate("/drive")}
              art={<ParcelBoxArt className="h-12 w-12" />}
            />
          </div>
        </section>
        </div>
      </div>
    </main>
  );
}

function MetricTile({ label, value, icon }: { label: string; value: string | number; icon: ReactNode }) {
  return (
    <div className="min-w-0 rounded-[17px] border border-[#ECEEF2] bg-white px-3 py-3 shadow-[0_4px_15px_rgba(17,19,21,0.035)]">
      <span className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-[#FFF6E5] text-[#A06C11]">{icon}</span>
      <p className="mt-2 text-[9px] text-[#8E95A2]">{label}</p>
      <p className="mt-0.5 truncate text-[14px] font-extrabold tracking-[-0.02em] text-[#111315]">{value}</p>
    </div>
  );
}

function QuestCard({ quest, isJoining, onJoin }: { quest: QuestWithProgress; isJoining: boolean; onJoin: () => void }) {
  const isComplete = quest.my_status === "completed";
  const isJoined = quest.my_status === "active" || isComplete;
  const target = quest.requirements?.match(/(\d+)\s+(?:trips?|rides?|deliveries?)/i)?.[1];
  const progress = target ? Math.min(100, (quest.my_progress / Number(target)) * 100) : null;

  return (
    <article className="rounded-[20px] border border-[#ECEEF2] bg-white p-3.5 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#FFF6E5] text-[#A06C11]">
          {isComplete ? <Check size={17} /> : <Star size={16} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold leading-4 text-[#111315]">{quest.title}</h3>
              <p className="mt-1 text-[10px] leading-4 text-[#737B86]">{quest.description || quest.requirements || "Take on this goal and earn a bonus."}</p>
            </div>
            <span className="shrink-0 text-[12px] font-extrabold text-[#111315]">{formatMoney(quest.reward_amount_cents)}</span>
          </div>
          {progress != null && (
            <div className="mt-3">
              <div className="h-[3px] overflow-hidden rounded-full bg-[#EEF0F4]" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full rounded-full bg-[#F5A623]" />
              </div>
              <p className="mt-1 text-[9px] text-[#9299A3]">{quest.my_progress} of {target} trips</p>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            {isJoined && <span className="text-[9px] font-semibold text-[#16A34A]">{isComplete ? "Completed" : "In progress"}</span>}
            <button
              type="button"
              onClick={onJoin}
              disabled={isJoined || isJoining}
              className="ml-auto inline-flex items-center gap-1 text-[10px] font-bold text-[#A06C11] transition hover:text-[#111315] disabled:text-[#9299A3]"
            >
              {isJoining ? "Joining…" : isComplete ? "Completed" : isJoined ? "Joined" : "Join quest"}
              {!isJoined && <ChevronRight size={13} />}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function StandingMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 px-2 first:pl-0 last:pr-0">
      <p className="truncate text-[9px] text-[#9299A3]">{label}</p>
      <p className="mt-1 truncate text-[12px] font-extrabold text-[#111315]">{value}</p>
    </div>
  );
}

function EarnMethodCard({
  title,
  description,
  action,
  onClick,
  art,
}: {
  title: string;
  description: string;
  action: string;
  onClick: () => void;
  art: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[19px] border border-[#ECEEF2] bg-white p-3 text-left shadow-[0_5px_18px_rgba(17,19,21,0.035)] transition hover:-translate-y-0.5 hover:shadow-[0_9px_22px_rgba(17,19,21,0.08)]"
    >
      <div className="flex h-12 items-center">{art}</div>
      <h3 className="mt-2 text-[11px] font-extrabold text-[#111315]">{title}</h3>
      <p className="mt-1 min-h-7 text-[9px] leading-4 text-[#737B86]">{description}</p>
      <span className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-[#A06C11]">{action}<ArrowRight size={11} /></span>
    </button>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function getInitials(name?: string | null) {
  if (!name) return "ZD";
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

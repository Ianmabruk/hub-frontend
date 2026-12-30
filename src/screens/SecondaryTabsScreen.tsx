import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowDownToLine, ArrowRight, Bell, Check, LogOut, MapPin, Package, Save, Wallet } from "lucide-react";
import { CityMapCanvas } from "@/components/CityMapCanvas";
import { EarningsBarChart } from "@/components/EarningsBarChart";
import { VehicleBayStage } from "@/components/shipment/VehicleBayStage";
import { resolveVehicleType, VEHICLES } from "@/config/vehicles";
import { driverApi } from "@/api/driver";
import { formatMoney, type Notification, type Trip } from "@/types";
import { computeBayLayout } from "@/utils/packParcels";
import { createShipmentState } from "@/utils/shipmentState";

type DriverTab = "drive" | "earnings" | "inbox" | "account";

const TITLES: Record<DriverTab, { title: string; subtitle: string }> = {
  drive: { title: "Let’s get moving", subtitle: "Your map and recent trips." },
  earnings: { title: "Your earnings", subtitle: "A clear view of what you’ve earned." },
  inbox: { title: "Inbox", subtitle: "Updates for your driver account." },
  account: { title: "Your account", subtitle: "Manage your driver profile." },
};

export function SecondaryTabsScreen({
  initialTab,
  onLogout,
}: {
  initialTab: DriverTab;
  onLogout: () => void;
}) {
  const { title, subtitle } = TITLES[initialTab];

  return (
    <main className="flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-[#F8F9FB]">
      <header className="px-5 pb-4 pt-5 md:px-8 md:pb-6 md:pt-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A06C11]">Driver's Hub · Driver</p>
        <h1 className="mt-1 text-[23px] font-extrabold leading-tight tracking-[-0.04em] text-[#111315]">{title}</h1>
        <p className="mt-1 text-xs text-[#8E95A2]">{subtitle}</p>
      </header>
      <div className="app-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-24 md:px-8 md:pb-8">
        {initialTab === "drive" && <DrivePage />}
        {initialTab === "earnings" && <EarningsPage />}
        {initialTab === "inbox" && <InboxPage />}
        {initialTab === "account" && <AccountPage onLogout={onLogout} />}
      </div>
    </main>
  );
}

function DrivePage() {
  const queryClient = useQueryClient();
  const dashboard = useQuery({ queryKey: ["driver", "dashboard"], queryFn: () => driverApi.dashboard() });
  const status = dashboard.data?.driver.availability_status || "offline";
  const online = status === "online";
  const trips = useQuery({
    queryKey: ["driver", "trips", "history"],
    queryFn: () => driverApi.tripHistory({ per_page: 10 }),
    refetchInterval: 15000,
  });
  const activeTrips = (trips.data?.items || []).filter((trip) =>
    trip.order_type === "parcel" && !["completed", "delivered", "cancelled"].includes(trip.trip_status)
  );
  const activeTrip = activeTrips[0];
  const vehicleType = resolveVehicleType(dashboard.data?.driver.vehicle_category);
  const activeShipment = activeTrip ? createShipmentState(activeTrip, vehicleType) : null;
  const activeBayLayout = activeShipment
    ? computeBayLayout(vehicleType, activeShipment.parcels, VEHICLES[vehicleType].bayBounds)
    : null;
  const availableTrips = useQuery({
    queryKey: ["driver", "available-trips"],
    queryFn: () => driverApi.availableTrips({ per_page: 20 }),
    enabled: online && dashboard.data?.driver.verification_status === "approved",
    refetchInterval: online ? 15000 : false,
  });
  const acceptTrip = useMutation({
    mutationFn: (tripId: number) => driverApi.acceptTrip(tripId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["driver", "trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "available-trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "dashboard"] });
    },
  });
  const updateTripStatus = useMutation({
    mutationFn: async ({ tripId, status, confirmLoadAndStart }: {
      tripId: number;
      status: Trip["trip_status"];
      confirmLoadAndStart?: boolean;
    }) => {
      if (confirmLoadAndStart) {
        await driverApi.updateTripStatus(tripId, "picked_up");
        return driverApi.updateTripStatus(tripId, "in_transit");
      }
      return driverApi.updateTripStatus(tripId, status);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["driver", "trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "dashboard"] });
    },
  });
  const availability = useMutation({
    mutationFn: (status: "online" | "offline") => driverApi.setAvailability(status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver", "dashboard"] }),
  });
  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
      <section className="overflow-hidden rounded-[22px] border border-[#ECEEF2] bg-white p-2 shadow-[0_8px_24px_rgba(17,19,21,0.05)] lg:col-span-8">
        <div className="h-[260px] overflow-hidden rounded-[16px] md:h-[420px]">
          <CityMapCanvas className="h-full w-full" />
        </div>
      </section>

      <section className="lg:col-span-12">
        <div className={`mb-3 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border p-4 ${
          activeTrip ? "border-[#F2D9A9] bg-[#FFFCF5]" : "border-[#ECEEF2] bg-white"
        }`}>
          <div className="flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-[13px] ${
              activeTrip ? "bg-[#F5A623] text-[#111315]" : "bg-[#F3F4F6] text-[#737B86]"
            }`}>
              <Package size={18} />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8E95A2]">Assignment</p>
              <h2 className="mt-0.5 text-sm font-extrabold text-[#111315]">
                {trips.isLoading ? "Checking your assignment…" : activeTrip ? "Taking a delivery" : "Standby"}
              </h2>
              <p className="mt-0.5 text-[10px] text-[#737B86]">
                {activeTrip ? `Order ${activeTrip.order_reference || `#${activeTrip.id}`}` : "No active parcel delivery"}
              </p>
            </div>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-[9px] font-bold ${
            activeTrip ? "bg-[#FFF3D9] text-[#8A5E12]" : "bg-[#F3F4F6] text-[#737B86]"
          }`}>
            {activeTrip ? activeTrip.trip_status.replace(/_/g, " ") : "Available"}
          </span>
        </div>
        {trips.isLoading ? <LoadingCard /> : trips.error ? <ErrorBanner message={trips.error.message} /> : activeTrip && activeShipment ? (
          <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
            <VehicleBayStage
              shipment={activeShipment}
              mode="driver-loading"
              vehicleType={vehicleType}
              onRetryRoute={() => trips.refetch()}
            />
            <aside className="min-w-0 rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8E95A2]">Manifest</p>
                  <h3 className="mt-1 truncate text-sm font-extrabold text-[#111315]">{activeTrip.order_reference || `Delivery #${activeTrip.id}`}</h3>
                </div>
                <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[9px] font-bold capitalize text-[#515965]">
                  {activeTrip.trip_status.replace(/_/g, " ")}
                </span>
              </div>
              <div className="mt-4 space-y-2">
                {activeBayLayout?.placedParcels.map((parcel) => (
                  <div key={parcel.id} className="flex items-center justify-between gap-3 rounded-[13px] bg-[#F8F9FB] px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${parcel.loaded ? "bg-[#F5A623]" : "bg-[#CBD2D9]"}`} />
                      <span className="truncate text-[10px] font-semibold capitalize text-[#414852]">{parcel.label}</span>
                    </div>
                    <span className="shrink-0 text-[9px] tabular-nums text-[#737B86]">{parcel.weightKg} kg</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#ECEEF2] pt-3">
                <div>
                  <p className="text-[9px] text-[#9299A3]">Pickup</p>
                  <p className="mt-1 truncate text-[10px] font-semibold text-[#414852]" title={activeTrip.pickup_location}>{activeTrip.pickup_location}</p>
                </div>
                <div>
                  <p className="text-[9px] text-[#9299A3]">Destination</p>
                  <p className="mt-1 truncate text-[10px] font-semibold text-[#414852]" title={activeTrip.destination}>{activeTrip.destination}</p>
                </div>
              </div>
              {activeBayLayout?.overflowWarning && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700">
                  This parcel exceeds the selected vehicle’s capacity.
                </p>
              )}
              {(() => {
                const action = nextTripStatus(activeTrip.trip_status, activeTrip.negotiation_status);
                if (!action) return null;
                const confirmLoadAndStart = activeTrip.trip_status === "pickup_in_progress";
                return (
                  <button
                    type="button"
                    onClick={() => updateTripStatus.mutate({
                      tripId: activeTrip.id,
                      status: action.status,
                      confirmLoadAndStart,
                    })}
                    disabled={updateTripStatus.isPending}
                    className="brand-btn mt-4 min-h-11 w-full py-2.5 text-[10px]"
                  >
                    {updateTripStatus.isPending && updateTripStatus.variables?.tripId === activeTrip.id
                      ? "Updating delivery…"
                      : confirmLoadAndStart
                        ? "Confirm Loaded & Start Trip"
                        : action.label}
                    <ArrowRight size={14} />
                  </button>
                );
              })()}
              {updateTripStatus.error && <p role="alert" className="mt-2 text-[10px] text-red-700">{updateTripStatus.error.message}</p>}
            </aside>
          </div>
        ) : (
          <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(240px,0.65fr)]">
            <VehicleBayStage shipment={null} mode="driver-loading" vehicleType={vehicleType} />
            <div className="flex flex-col justify-center rounded-[20px] border border-dashed border-[#D8DCE1] bg-white p-5">
              <p className="text-sm font-extrabold text-[#111315]">Your vehicle is ready</p>
              <p className="mt-1 text-[11px] leading-5 text-[#737B86]">
                Accept a delivery request to see its route, manifest, live distance, and loading progress here.
              </p>
              <p className="mt-4 text-[9px] font-semibold text-[#9299A3]">Parked · {vehicleType.replace("motorbike", "motorbike")}</p>
            </div>
          </div>
        )}
      </section>

      <section className="flex items-center justify-between gap-3 rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)] lg:col-span-4">
        <div>
          <p className="text-[10px] text-[#9299A3]">Availability</p>
          <div className="mt-1 flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${online ? "status-online bg-[#16A34A]" : "bg-[#9CA3AF]"}`} />
            <p className="text-sm font-bold text-[#111315]">{status === "busy" ? "On a trip" : online ? "Online" : "Offline"}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => availability.mutate(online ? "offline" : "online")}
          disabled={availability.isPending || dashboard.isLoading || status === "busy"}
          className="brand-btn px-4 py-2.5 text-xs"
        >
          {availability.isPending ? "Updating…" : online ? "Go offline" : "Go online"}
        </button>
      </section>
      {availability.error && <div className="lg:col-span-12"><ErrorBanner message={availability.error.message} /></div>}

      {dashboard.data?.driver.verification_status === "approved" && (
        <section className="lg:col-span-12">
          <SectionHeading title="Available parcel deliveries" subtitle={online ? "New requests refresh automatically" : "Go online to see delivery requests"} />
          {availableTrips.error && <ErrorBanner message={availableTrips.error.message} />}
          {acceptTrip.error && <ErrorBanner message={acceptTrip.error.message} />}
          {availableTrips.isLoading && online ? <LoadingCard /> : availableTrips.data?.items.length ? (
            <div className="grid gap-2.5 xl:grid-cols-2">
              {availableTrips.data.items.map((trip) => (
                <article key={trip.id} className="rounded-[19px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#A06C11]">{trip.order_reference}</p>
                      <p className="mt-1 truncate text-xs font-extrabold text-[#111315]">{trip.pickup_location}</p>
                      <p className="mt-1 truncate text-[10px] text-[#737B86]">To {trip.destination}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#FFF3D9] px-3 py-1.5 text-[10px] font-extrabold text-[#111315]">KSh {trip.agreed_delivery_fee_ksh ?? trip.delivery_fee_ksh}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[9px] text-[#737B86]">
                    <span>{trip.distance_miles?.toFixed(2)} road mi{trip.billable_miles != null ? ` · ${trip.billable_miles} billable` : ""}</span>
                    <span>{trip.parcel_category?.replace(/_/g, " ")}</span>
                    <span>{trip.parcel_weight_kg} kg</span>
                    {trip.is_fragile && <span className="font-semibold text-[#A06C11]">Fragile</span>}
                  </div>
                  <div className="mt-2 border-t border-[#F0F1F4] pt-2 text-[9px] text-[#515965]">
                    Recipient: {trip.recipient_name} · {trip.recipient_phone}
                    {trip.delivery_instructions && <p className="mt-1 text-[#737B86]">{trip.delivery_instructions}</p>}
                    {trip.parcel_photo_url && <img src={trip.parcel_photo_url} alt="Parcel photo" className="mt-2 max-h-28 rounded-lg object-cover" />}
                  </div>
                  <button type="button" onClick={() => acceptTrip.mutate(trip.id)} disabled={acceptTrip.isPending || !online} className="brand-btn mt-3 min-h-10 w-full py-2 text-[10px]">
                    {acceptTrip.isPending && acceptTrip.variables === trip.id ? "Accepting…" : "Accept delivery"}
                  </button>
                </article>
              ))}
            </div>
          ) : online ? (
            <EmptyCard icon={<MapPin size={18} />} title="No delivery requests nearby" message="New parcel orders will appear here when available." />
          ) : (
            <EmptyCard icon={<MapPin size={18} />} title="You’re offline" message="Go online to see available parcel deliveries." />
          )}
        </section>
      )}

      <section className="lg:col-span-12">
        <SectionHeading title="Recent trips" subtitle="Your latest activity" />
        {trips.isLoading ? (
          <LoadingCard />
        ) : trips.error ? (
          <ErrorBanner message={trips.error.message} />
        ) : trips.data?.items.length ? (
          <div className="space-y-2">
            {trips.data.items.map((trip) => <TripRow key={trip.id} trip={trip} />)}
          </div>
        ) : (
          <EmptyCard icon={<MapPin size={18} />} title="No trips yet" message="Completed trips will appear here." />
        )}
      </section>
    </div>
  );
}

function EarningsPage() {
  const [range, setRange] = useState("week");
  const summary = useQuery({ queryKey: ["driver", "earnings", "summary"], queryFn: () => driverApi.earningsSummary() });
  const chart = useQuery({ queryKey: ["driver", "earnings", "chart", range], queryFn: () => driverApi.earningsChart(range) });
  const history = useQuery({ queryKey: ["driver", "earnings", "history"], queryFn: () => driverApi.earnings({ per_page: 20 }) });

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
      <section className="rounded-[22px] bg-[#1E2024] p-5 text-white shadow-[0_8px_22px_rgba(17,19,21,0.12)] lg:col-span-4">
        <div className="flex items-center gap-2 text-white/65"><Wallet size={15} /><span className="text-[10px]">Lifetime net earnings</span></div>
        {summary.isLoading ? <div className="mt-3 h-8 w-36 animate-pulse rounded-lg bg-white/15" /> : summary.error ? (
          <p role="alert" className="mt-3 text-xs text-red-200">Couldn’t load your total. {summary.error.message}</p>
        ) : (
          <p className="mt-2 text-[30px] font-extrabold tracking-[-0.045em]">{formatMoney(summary.data?.net_amount_cents)}</p>
        )}
        <div className="mt-4 flex gap-4 border-t border-white/10 pt-3 text-[10px]">
          <span className="text-white/60">Gross <b className="ml-1 text-white">{formatMoney(summary.data?.gross_amount_cents)}</b></span>
          <span className="text-white/60">Deductions <b className="ml-1 text-white">{formatMoney(summary.data?.deduction_amount_cents)}</b></span>
        </div>
      </section>

      <div className="lg:col-span-8">
        {chart.error ? <ErrorBanner message={chart.error.message} /> : chart.isLoading ? <LoadingCard height="h-[300px]" /> : (
          <EarningsBarChart data={chart.data?.data || []} range={range} onRangeChange={setRange} />
        )}
      </div>

      <section className="lg:col-span-12">
        <SectionHeading title="Recent earnings" subtitle="Payout activity" />
        {history.isLoading ? <LoadingCard /> : history.error ? <ErrorBanner message={history.error.message} /> : history.data?.items.length ? (
          <div className="overflow-hidden rounded-[20px] border border-[#ECEEF2] bg-white shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
            {history.data.items.map((earning) => (
              <div key={earning.id} className="flex items-center gap-3 border-b border-[#F0F1F4] px-4 py-3 last:border-0">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF6E5] text-[#A06C11]"><ArrowDownToLine size={16} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold capitalize text-[#111315]">{earning.earning_type.replace(/_/g, " ")}</p>
                  <p className="mt-0.5 text-[10px] text-[#9299A3]">{formatDate(earning.created_at)}</p>
                </div>
                <span className="text-xs font-extrabold text-[#111315]">{formatMoney(earning.net_amount_cents)}</span>
              </div>
            ))}
          </div>
        ) : <EmptyCard icon={<Wallet size={18} />} title="No earnings yet" message="Your earnings history will show up here." />}
      </section>
    </div>
  );
}

function InboxPage() {
  const queryClient = useQueryClient();
  const notifications = useQuery({
    queryKey: ["driver", "notifications"],
    queryFn: () => driverApi.notifications({ per_page: 30 }),
  });
  const markRead = useMutation({
    mutationFn: (id: number) => driverApi.markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver", "notifications"] }),
  });

  return (
    <section className="mx-auto max-w-[960px]">
      {notifications.error && <ErrorBanner message={notifications.error.message} />}
      {notifications.isLoading ? <LoadingCard /> : notifications.data?.items.length ? (
        <div className="space-y-2.5">
          {notifications.data.items.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onRead={() => markRead.mutate(notification.id)}
              isPending={markRead.isPending && markRead.variables === notification.id}
            />
          ))}
          {markRead.error && <ErrorBanner message={markRead.error.message} />}
        </div>
      ) : (
        <EmptyCard icon={<Bell size={18} />} title="You’re all caught up" message="Important updates and trip notices will land here." />
      )}
    </section>
  );
}

function AccountPage({ onLogout }: { onLogout: () => void }) {
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: ["driver", "profile"], queryFn: () => driverApi.profile() });
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (profile.data?.driver) {
      setFullName(profile.data.driver.full_name);
      setPhone(profile.data.driver.phone_number || "");
    }
  }, [profile.data]);

  const update = useMutation({
    mutationFn: () => driverApi.updateProfile({ full_name: fullName.trim(), phone_number: phone.trim() }),
    onSuccess: () => {
      setMessage("Profile saved.");
      queryClient.invalidateQueries({ queryKey: ["driver", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["driver", "dashboard"] });
    },
    onError: (error) => setMessage(error.message),
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    update.mutate();
  };

  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      {profile.isLoading ? <LoadingCard /> : profile.error ? <ErrorBanner message={profile.error.message} /> : (
        <>
          <form onSubmit={submit} className="rounded-[22px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
            <label className="mb-4 block">
              <span className="mb-1.5 block text-[10px] font-semibold text-[#68707C]">Full name</span>
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={2} className="input-field" autoComplete="name" />
            </label>
            <label className="mb-4 block">
              <span className="mb-1.5 block text-[10px] font-semibold text-[#68707C]">Phone number</span>
              <input value={phone} onChange={(event) => setPhone(event.target.value)} className="input-field" autoComplete="tel" type="tel" />
            </label>
            <div className="mb-4 rounded-xl bg-[#F8F9FB] px-3 py-2.5">
              <p className="text-[10px] text-[#9299A3]">Email address</p>
              <p className="mt-1 text-xs font-semibold text-[#414852]">{profile.data?.user.email}</p>
            </div>
            <button type="submit" disabled={update.isPending} className="brand-btn w-full">
              <Save size={15} /> {update.isPending ? "Saving…" : "Save changes"}
            </button>
            {message && <p role={update.error ? "alert" : "status"} className={`mt-3 text-center text-[10px] ${update.error ? "text-red-700" : "text-green-700"}`}>{update.error?.message || message}</p>}
          </form>

          {profile.data?.driver && <div className="rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
            <p className="text-xs font-bold text-[#111315]">Driver verification</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] capitalize text-[#737B86]">{profile.data?.driver.verification_status.replace(/_/g, " ")}</span>
              <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[9px] font-semibold capitalize text-[#515965]">{profile.data?.driver.availability_status}</span>
            </div>
          </div>}
        </>
      )}

      <button type="button" onClick={onLogout} className="flex w-full items-center justify-center gap-2 rounded-[14px] border border-[#ECEEF2] bg-white py-3 text-xs font-semibold text-[#515965] transition hover:bg-[#F8F9FB]">
        <LogOut size={15} /> Sign out
      </button>
    </div>
  );
}

function TripRow({ trip }: { trip: Trip }) {
  return (
    <article className="rounded-[18px] border border-[#ECEEF2] bg-white p-3.5 shadow-[0_4px_15px_rgba(17,19,21,0.035)]">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF6E5] text-[#A06C11]"><MapPin size={15} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-[#111315]">{trip.pickup_location}</p>
          <div className="my-1.5 ml-1 h-3 border-l border-dashed border-[#D1D5DB]" />
          <p className="truncate text-[10px] text-[#737B86]">{trip.destination}</p>
        </div>
        <div className="text-right">
          <span className="text-xs font-extrabold text-[#111315]">{trip.order_type === "parcel" ? `KSh ${trip.delivery_fee_ksh ?? 0}` : formatMoney(trip.fare_amount_cents)}</span>
          <p className="mt-1 text-[9px] capitalize text-[#9299A3]">{trip.trip_status.replace(/_/g, " ")}</p>
        </div>
      </div>
      <p className="mt-2 pl-11 text-[9px] text-[#9299A3]">{formatDate(trip.created_at)}</p>
    </article>
  );
}

function nextTripStatus(status: Trip["trip_status"], negotiationStatus: string | null): { status: Trip["trip_status"]; label: string } | null {
  const transitions: Partial<Record<Trip["trip_status"], { status: Trip["trip_status"]; label: string }>> = {
    driver_assigned: { status: "pickup_in_progress", label: "Head to pickup" },
    pickup_in_progress: { status: "picked_up", label: "Confirm parcel pickup" },
    accepted: { status: "arrived", label: "I’m at pickup" },
    arrived: { status: "picked_up", label: "Parcel collected" },
    in_transit: { status: "delivered", label: "Mark delivered" },
    picked_up: negotiationStatus === "agreed"
      ? { status: "in_transit", label: "Start delivery" }
      : { status: "in_progress", label: "Start delivery" },
    in_progress: { status: "completed", label: "Mark delivered" },
  };
  return transitions[status] || null;
}

function NotificationCard({ notification, onRead, isPending }: { notification: Notification; onRead: () => void; isPending: boolean }) {
  return (
    <article className={`rounded-[18px] border p-4 shadow-[0_4px_15px_rgba(17,19,21,0.035)] ${notification.read_at ? "border-[#ECEEF2] bg-white" : "border-[#F2D9A9] bg-[#FFFCF5]"}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF1D1] text-[#A06C11]"><Bell size={16} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xs font-bold text-[#111315]">{notification.title}</h2>
            {!notification.read_at && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#F5A623]" />}
          </div>
          {notification.message && <p className="mt-1 text-[10px] leading-4 text-[#68707C]">{notification.message}</p>}
          <p className="mt-2 text-[9px] text-[#9299A3]">{formatDate(notification.created_at)}</p>
          {!notification.read_at && (
            <button type="button" onClick={onRead} disabled={isPending} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#A06C11] disabled:opacity-60">
              <Check size={12} /> {isPending ? "Marking…" : "Mark as read"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-2.5 flex items-center justify-between px-1">
      <div>
        <h2 className="text-sm font-extrabold text-[#111315]">{title}</h2>
        <p className="mt-0.5 text-[10px] text-[#8E95A2]">{subtitle}</p>
      </div>
      <ArrowRight size={15} className="text-[#9299A3]" />
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-[16px] border border-red-100 bg-red-50 p-3 text-[10px] text-red-700">
      <AlertCircle size={14} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function LoadingCard({ height = "h-28" }: { height?: string }) {
  return <div className={`${height} animate-pulse rounded-[20px] border border-[#ECEEF2] bg-white`} />;
}

function EmptyCard({ icon, title, message }: { icon: ReactNode; title: string; message: string }) {
  return (
    <div className="flex flex-col items-center rounded-[20px] border border-[#ECEEF2] bg-white px-5 py-7 text-center shadow-[0_4px_15px_rgba(17,19,21,0.035)]">
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6] text-[#8E95A2]">{icon}</span>
      <p className="text-xs font-bold text-[#414852]">{title}</p>
      <p className="mt-1 text-[10px] text-[#9299A3]">{message}</p>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

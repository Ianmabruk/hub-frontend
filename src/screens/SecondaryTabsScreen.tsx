import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowDownToLine, ArrowRight, Bell, Check, LocateFixed, LogOut, MapPin, Package, Save, Wallet } from "lucide-react";
import { CityMapCanvas } from "@/components/CityMapCanvas";
import DeliveryFleetAnimation, { DeliveryFleetFallbackNotice } from "@/components/DeliveryFleetAnimation";
import { EarningsBarChart } from "@/components/EarningsBarChart";
import { resolveVehicleType, VEHICLES } from "@/config/vehicles";
import { driverApi } from "@/api/driver";
import type { DriverNegotiation } from "@/api/driver";
import { formatMoney, type Notification, type Trip } from "@/types";
import { computeBayLayout } from "@/utils/packParcels";
import { createShipmentState } from "@/utils/shipmentState";
import { deliveryFleetVehicleType, isDeliveryAccepted } from "@/utils/deliveryAcceptance";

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
  const [acceptedTrip, setAcceptedTrip] = useState<Trip | null>(null);
  const [dismissedRevealTripId, setDismissedRevealTripId] = useState<number | null>(null);
  const [offerPrices, setOfferPrices] = useState<Record<number, string>>({});
  const [counterPrices, setCounterPrices] = useState<Record<number, string>>({});
  const [driverLocation, setDriverLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const dashboard = useQuery({ queryKey: ["driver", "dashboard"], queryFn: () => driverApi.dashboard() });
  const status = dashboard.data?.driver.availability_status || "offline";
  const online = status === "online";
  const approved = dashboard.data?.driver.verification_status === "approved";
  const trips = useQuery({
    queryKey: ["driver", "trips", "history"],
    queryFn: () => driverApi.tripHistory({ per_page: 10 }),
    refetchInterval: 5000,
  });
  const activeTrips = (trips.data?.items || []).filter((trip) =>
    trip.order_type === "parcel" && !["completed", "cancelled"].includes(trip.trip_status)
  );
  const activeTrip = activeTrips[0];
  const vehicleType = resolveVehicleType(dashboard.data?.driver.vehicle_category);
  const acceptedTripFromServer = acceptedTrip
    ? trips.data?.items.find((trip) => trip.id === acceptedTrip.id)
    : undefined;
  const assignedTrip = acceptedTrip
    ? acceptedTripFromServer ?? (trips.isLoading || trips.isFetching ? acceptedTrip : null)
    : activeTrip;
  const driverId = dashboard.data?.driver.id;
  const isAccepted = isDeliveryAccepted(assignedTrip, driverId);
  const animationTrip = isAccepted ? assignedTrip : null;
  const revealTrip = animationTrip
    && ["accepted", "driver_assigned"].includes(animationTrip.trip_status)
      ? animationTrip
      : null;
  const isRevealOpen = !!revealTrip && revealTrip.id !== dismissedRevealTripId;
  const fleetVehicleType = deliveryFleetVehicleType(
    animationTrip?.vehicle_type || dashboard.data?.driver.vehicle_category,
  );
  const activeShipment = activeTrip ? createShipmentState(activeTrip, vehicleType) : null;
  const activeBayLayout = activeShipment
    ? computeBayLayout(vehicleType, activeShipment.parcels, VEHICLES[vehicleType].bayBounds)
    : null;
  const availableTrips = useQuery({
    queryKey: ["driver", "available-trips"],
    queryFn: () => driverApi.availableTrips({ per_page: 20 }),
    enabled: !!dashboard.data,
    refetchInterval: dashboard.data ? 5000 : false,
  });
  const deliveryQuests = useQuery({
    queryKey: ["driver", "delivery-quests"],
    queryFn: () => driverApi.deliveryQuests({ per_page: 50 }),
    enabled: approved,
    refetchInterval: approved ? 5000 : false,
  });
  const acceptDeliveryQuest = useMutation({
    mutationFn: (tripId: number) => driverApi.acceptDeliveryQuest(tripId),
    onSuccess: async (result) => {
      setAcceptedTrip(result.trip);
      setDismissedRevealTripId(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["driver", "delivery-quests"] }),
        queryClient.invalidateQueries({ queryKey: ["driver", "trips"] }),
        queryClient.invalidateQueries({ queryKey: ["driver", "dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["driver", "notifications"] }),
      ]);
    },
  });
  const locateDriver = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Location is unavailable. You can still browse and accept quests.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setDriverLocation({ latitude: coords.latitude, longitude: coords.longitude }),
      () => setLocationError("Location access was denied. You can still browse and accept quests."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  };
  const sortedDeliveryQuests = [...(deliveryQuests.data?.items || [])].sort((first, second) => {
    if (driverLocation) {
      const firstDistance = distanceToPickupKm(driverLocation, first);
      const secondDistance = distanceToPickupKm(driverLocation, second);
      if (firstDistance != null && secondDistance != null && firstDistance !== secondDistance) {
        return firstDistance - secondDistance;
      }
      if (firstDistance != null && secondDistance == null) return -1;
      if (firstDistance == null && secondDistance != null) return 1;
    }
    return Date.parse(second.quest_published_at || second.created_at) - Date.parse(first.quest_published_at || first.created_at);
  });
  const negotiations = useQuery({
    queryKey: ["driver", "negotiations"],
    queryFn: () => driverApi.negotiations(),
    enabled: approved,
    refetchInterval: approved ? 15000 : false,
  });
  const submitOffer = useMutation({
    mutationFn: ({ tripId, amount }: { tripId: number; amount: number }) =>
      driverApi.submitOffer(tripId, { amount_ksh: amount }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["driver", "trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "available-trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "negotiations"] });
    },
  });
  const acceptCustomerOffer = useMutation({
    mutationFn: (tripId: number) => driverApi.acceptCustomerOffer(tripId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["driver", "available-trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "negotiations"] });
    },
  });
  const respondNegotiation = useMutation({
    mutationFn: ({ negotiationId, action, amount }: {
      negotiationId: number;
      action: "accept" | "counteroffer" | "reject";
      amount?: number;
    }) => driverApi.respondNegotiation(negotiationId, { action, amount_ksh: amount }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["driver", "negotiations"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "available-trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver", "trips"] });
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
        <div className="mb-4">
          {fleetVehicleType ? (
            <DeliveryFleetAnimation
              key={`${animationTrip?.id ?? "standby"}-${animationTrip?.driver_id ?? "unassigned"}`}
              vehicleType={fleetVehicleType}
              userRole="driver"
              isAccepted={isAccepted}
              showReplayButton={isAccepted}
            />
          ) : (
            <DeliveryFleetFallbackNotice
              userRole="driver"
              isAccepted={isAccepted}
              vehicleLabel={animationTrip?.vehicle_type || dashboard.data?.driver.vehicle_category || "vehicle"}
            />
          )}
        </div>
        {isRevealOpen && revealTrip ? (
          <div className="lg:col-span-12 rounded-[20px] border border-[#F2D9A9] bg-[#FFFCF5] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8A5E12]">Delivery accepted</p>
                <h3 className="mt-1 text-sm font-extrabold text-[#111315]">
                  {revealTrip.order_reference || `Order #${revealTrip.id}`} · {revealTrip.sender_name || "Customer"}
                </h3>
              </div>
              <p className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#414852]">
                KSh {(revealTrip.agreed_delivery_fee_ksh ?? revealTrip.delivery_fee_ksh ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[14px] bg-white p-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-[#9299A3]">Pickup</p>
                <p className="mt-1 text-[11px] font-semibold text-[#414852]">{revealTrip.pickup_location}</p>
              </div>
              <div className="rounded-[14px] bg-white p-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-[#9299A3]">Destination</p>
                <p className="mt-1 text-[11px] font-semibold text-[#414852]">{revealTrip.destination}</p>
              </div>
              <div className="rounded-[14px] bg-white p-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-[#9299A3]">Parcel</p>
                <p className="mt-1 text-[11px] font-semibold capitalize text-[#414852]">
                  {revealTrip.parcel_description?.trim() || revealTrip.parcel_category?.replace(/_/g, " ") || "Parcel"}
                  {" · "}{revealTrip.parcel_weight_kg ?? 0} kg
                </p>
              </div>
              <div className="rounded-[14px] bg-white p-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-[#9299A3]">Journey</p>
                <p className="mt-1 text-[11px] font-semibold text-[#414852]">
                  {revealTrip.route_distance_meters != null
                    ? `${(revealTrip.route_distance_meters / 1000).toFixed(1)} km`
                    : revealTrip.distance_miles != null
                      ? `${(revealTrip.distance_miles * 1.609344).toFixed(1)} km`
                      : "Distance unavailable"}
                  {" · "}{revealTrip.route_duration_seconds != null
                    ? `${Math.round(revealTrip.route_duration_seconds / 60)} min`
                    : "ETA unavailable"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDismissedRevealTripId(revealTrip.id);
                  setAcceptedTrip(null);
                }}
                className="min-h-11 rounded-[14px] border border-[#D8DCE1] bg-white px-4 py-2 text-[10px] font-bold text-[#414852]"
              >
                Back to Dashboard
              </button>
              {(() => {
                const action = nextTripStatus(revealTrip.trip_status, revealTrip.negotiation_status);
                if (!action) return null;
                return (
                  <button
                    type="button"
                    onClick={() => updateTripStatus.mutate(
                      { tripId: revealTrip.id, status: action.status },
                      {
                        onSuccess: () => {
                          setDismissedRevealTripId(revealTrip.id);
                          setAcceptedTrip(null);
                        },
                      },
                    )}
                    disabled={updateTripStatus.isPending}
                    className="brand-btn min-h-11 px-4 py-2 text-[10px]"
                  >
                    {updateTripStatus.isPending && updateTripStatus.variables?.tripId === revealTrip.id
                      ? "Updating delivery…"
                      : action.status === "pickup_in_progress"
                        ? "Start Trip Now"
                        : action.label}
                    <ArrowRight size={14} />
                  </button>
                );
              })()}
            </div>
            {updateTripStatus.error && <div className="mt-3"><ErrorBanner message={updateTripStatus.error.message} /></div>}
          </div>
        ) : trips.isLoading ? <LoadingCard /> : trips.error ? <ErrorBanner message={trips.error.message} /> : activeTrip && activeShipment ? (
          <div className="lg:col-span-12">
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
          <div className="lg:col-span-12 rounded-[20px] border border-dashed border-[#D8DCE1] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-[#111315]">Your vehicle is ready</p>
                <p className="mt-1 text-[11px] leading-5 text-[#737B86]">
                  Accept a delivery request to see its route, manifest, distance, and pickup details here.
                </p>
              </div>
              <p className="rounded-full bg-[#F3F4F6] px-3 py-1.5 text-[9px] font-semibold text-[#737B86]">
                Parked · {vehicleType}
              </p>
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
          disabled={availability.isPending || dashboard.isLoading || status === "busy" || (!approved && !online)}
          className="brand-btn px-4 py-2.5 text-xs"
        >
          {availability.isPending ? "Updating…" : online ? "Go offline" : "Go online"}
        </button>
      </section>
      {!approved && <p className="lg:col-span-12 text-[10px] text-[#737B86]">Delivery requests are visible while your account is pending. Verification is required to go online or send offers.</p>}
      {availability.error && <div className="lg:col-span-12"><ErrorBanner message={availability.error.message} /></div>}

      {approved && (
        <section className="lg:col-span-12">
          <SectionHeading title="Price negotiations" subtitle="Offers and counteroffers refresh automatically" />
          {negotiations.error && <ErrorBanner message={negotiations.error.message} />}
          {negotiations.isLoading ? <LoadingCard /> : negotiations.data?.length ? (
            <div className="grid gap-2.5 xl:grid-cols-2">
              {negotiations.data.map((item: DriverNegotiation) => {
                const currentOffer = item.negotiation.current_offer;
                const canRespond = item.negotiation.status === "open"
                  && item.negotiation.awaiting_role === "driver"
                  && currentOffer?.actor_role === "customer";
                const counterPrice = counterPrices[item.id] ?? String(currentOffer?.amount_ksh ?? "");
                const counterAmount = Number(counterPrice);
                const minimumPrice = item.trip.minimum_delivery_fee_ksh ?? 1;
                const maximumPrice = item.trip.maximum_delivery_fee_ksh ?? 1_000_000;
                const validCounter = Number.isInteger(counterAmount)
                  && counterAmount >= minimumPrice
                  && counterAmount <= maximumPrice;
                return (
                  <article key={item.id} className="rounded-[19px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#A06C11]">{item.trip.order_reference}</p>
                        <p className="mt-1 truncate text-xs font-extrabold text-[#111315]">{item.trip.pickup_location} → {item.trip.destination}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-[9px] font-bold capitalize text-[#515965]">{item.status.replace(/_/g, " ")}</span>
                    </div>
                    {currentOffer && (
                      <p className="mt-3 text-[10px] text-[#515965]">
                        {currentOffer.actor_role === "customer" ? "Customer offer" : "Your offer"} · KSh {currentOffer.amount_ksh?.toLocaleString("en-KE")}
                        {item.negotiation.awaiting_role && ` · Awaiting ${item.negotiation.awaiting_role}`}
                      </p>
                    )}
                    {canRespond && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => respondNegotiation.mutate({ negotiationId: item.id, action: "accept" })}
                          disabled={respondNegotiation.isPending}
                          className="brand-btn min-h-10 px-3 py-2 text-[10px]"
                        >
                          Accept offer
                        </button>
                        <input
                          type="number"
                          min={item.trip.minimum_delivery_fee_ksh ?? 1}
                          max={item.trip.maximum_delivery_fee_ksh ?? 1000000}
                          step="1"
                          inputMode="numeric"
                          value={counterPrice}
                          onChange={(event) => setCounterPrices((prices) => ({ ...prices, [item.id]: event.target.value }))}
                          aria-label="Counteroffer in Kenyan shillings"
                          className="input-field min-w-0 flex-1 basis-28"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (Number.isInteger(counterAmount)) {
                              respondNegotiation.mutate({
                                negotiationId: item.id,
                                action: "counteroffer",
                                amount: counterAmount,
                              });
                            }
                          }}
                          disabled={respondNegotiation.isPending || !validCounter}
                          className="outline-btn px-3 py-2 text-[10px]"
                        >
                          Counter
                        </button>
                        <button
                          type="button"
                          onClick={() => respondNegotiation.mutate({ negotiationId: item.id, action: "reject" })}
                          disabled={respondNegotiation.isPending}
                          className="outline-btn px-3 py-2 text-[10px] text-red-700"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : <EmptyCard icon={<Package size={18} />} title="No negotiations yet" message="Your offers and customer responses will appear here." />}
          {respondNegotiation.error && <ErrorBanner message={respondNegotiation.error.message} />}
        </section>
      )}

      {dashboard.data && (
        <section className="lg:col-span-12">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SectionHeading title="Delivery quests" subtitle="Agreed-price parcel deliveries · first eligible driver to accept gets assigned" />
            <button type="button" onClick={locateDriver} className="outline-btn min-h-9 px-3 py-2 text-[10px]">
              <LocateFixed size={14} /> {driverLocation ? "Location enabled" : "Sort by distance"}
            </button>
          </div>
          {locationError && <p role="status" className="mb-3 text-[10px] text-[#737B86]">{locationError}</p>}
          {deliveryQuests.error && <ErrorBanner message={deliveryQuests.error.message} />}
          {deliveryQuests.isLoading ? <LoadingCard /> : sortedDeliveryQuests.length ? (
            <div className="grid gap-2.5 xl:grid-cols-2">
              {sortedDeliveryQuests.map((trip) => {
                const distanceKm = driverLocation ? distanceToPickupKm(driverLocation, trip) : null;
                return (
                  <article key={trip.id} className="rounded-[19px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#A06C11]">{trip.order_reference}</p>
                        <p className="mt-1 truncate text-xs font-extrabold text-[#111315]">{trip.pickup_location}</p>
                        <p className="mt-1 truncate text-[10px] text-[#737B86]">To {trip.destination}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#FFF3D9] px-3 py-1.5 text-[10px] font-extrabold text-[#111315]">
                        KSh {(trip.agreed_delivery_fee_ksh ?? 0).toLocaleString("en-KE")}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[9px] text-[#737B86]">
                      <span>{trip.distance_miles?.toFixed(2)} road mi</span>
                      <span>{trip.parcel_category?.replace(/_/g, " ")}</span>
                      <span>{trip.parcel_weight_kg} kg</span>
                      <span>{trip.required_vehicle_category || "Any eligible vehicle"}</span>
                      {distanceKm != null && <span>{distanceKm.toFixed(1)} km away</span>}
                    </div>
                    <p className="mt-2 border-t border-[#F0F1F4] pt-2 text-[9px] text-[#515965]">
                      Customer contact details and handoff instructions are shared after assignment.
                    </p>
                    <button
                      type="button"
                      onClick={() => acceptDeliveryQuest.mutate(trip.id)}
                      disabled={!online || !trip.can_accept || acceptDeliveryQuest.isPending}
                      className="brand-btn mt-3 min-h-10 w-full py-2 text-[10px] disabled:opacity-50"
                    >
                      {acceptDeliveryQuest.isPending && acceptDeliveryQuest.variables === trip.id
                        ? "Accepting quest…"
                        : online
                          ? "Accept delivery quest"
                          : "Go online to accept"}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyCard icon={<Package size={18} />} title="No delivery quests available" message="Published agreed-price parcel deliveries matching your approved vehicle will appear here." />
          )}
          {acceptDeliveryQuest.error && <div className="mt-3"><ErrorBanner message={acceptDeliveryQuest.error.message} /></div>}
        </section>
      )}

      {dashboard.data && (
        <section className="lg:col-span-12">
          <SectionHeading
            title="Available parcel deliveries"
            subtitle={!online
              ? "Go online to view delivery requests"
              : approved
                ? "New requests refresh automatically"
                : "You can browse requests now; account approval is required to make an offer"}
          />
          {availableTrips.error && <ErrorBanner message={availableTrips.error.message} />}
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
                    Contact details and handoff instructions are shared only after assignment.
                    {trip.parcel_photo_url && <img src={trip.parcel_photo_url} alt="Parcel photo" className="mt-2 max-h-28 rounded-lg object-cover" />}
                  </div>
                  {trip.has_negotiation ? (
                    <p className="mt-3 rounded-xl bg-[#F8F9FB] px-3 py-2 text-[10px] text-[#737B86]">You already have a negotiation for this delivery.</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      <button
                        type="button"
                        onClick={() => acceptCustomerOffer.mutate(trip.id)}
                        disabled={!online || !approved || acceptCustomerOffer.isPending}
                        className="brand-btn min-h-10 w-full py-2 text-[10px]"
                      >
                        {acceptCustomerOffer.isPending && acceptCustomerOffer.variables === trip.id ? "Accepting price…" : `Accept customer price · KSh ${(trip.proposed_price_ksh ?? trip.delivery_fee_ksh ?? 0).toLocaleString("en-KE")}`}
                      </button>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={trip.minimum_delivery_fee_ksh ?? 1}
                          max={trip.maximum_delivery_fee_ksh ?? 1000000}
                          step="1"
                          inputMode="numeric"
                          value={offerPrices[trip.id] ?? String(trip.proposed_price_ksh ?? trip.delivery_fee_ksh ?? "")}
                          onChange={(event) => setOfferPrices((prices) => ({ ...prices, [trip.id]: event.target.value }))}
                          aria-label="Your offer in Kenyan shillings"
                          className="input-field min-w-0 flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const amount = Number(offerPrices[trip.id] ?? trip.proposed_price_ksh ?? trip.delivery_fee_ksh);
                            if (
                              Number.isInteger(amount)
                              && amount >= (trip.minimum_delivery_fee_ksh ?? 1)
                              && amount <= (trip.maximum_delivery_fee_ksh ?? 1_000_000)
                            ) submitOffer.mutate({ tripId: trip.id, amount });
                          }}
                          disabled={
                            !online
                            || !approved
                            || submitOffer.isPending
                            || Number(offerPrices[trip.id] ?? trip.proposed_price_ksh ?? trip.delivery_fee_ksh) < (trip.minimum_delivery_fee_ksh ?? 1)
                            || Number(offerPrices[trip.id] ?? trip.proposed_price_ksh ?? trip.delivery_fee_ksh) > (trip.maximum_delivery_fee_ksh ?? 1_000_000)
                          }
                          className="outline-btn min-h-10 px-4 py-2 text-[10px]"
                        >
                          {submitOffer.isPending && submitOffer.variables?.tripId === trip.id ? "Sending…" : "Make offer"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : online ? (
            <EmptyCard icon={<MapPin size={18} />} title="No delivery requests nearby" message="New parcel orders will appear here when available." />
          ) : (
            <EmptyCard icon={<MapPin size={18} />} title="You’re offline" message="Go online to see available parcel deliveries." />
          )}
          {submitOffer.error && <div className="mt-3"><ErrorBanner message={submitOffer.error.message} /></div>}
          {acceptCustomerOffer.error && <div className="mt-3"><ErrorBanner message={acceptCustomerOffer.error.message} /></div>}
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
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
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

function distanceToPickupKm(
  origin: { latitude: number; longitude: number },
  trip: Trip,
): number | null {
  if (trip.pickup_latitude == null || trip.pickup_longitude == null) return null;
  const toRadians = (degrees: number) => degrees * Math.PI / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(trip.pickup_latitude - origin.latitude);
  const longitudeDelta = toRadians(trip.pickup_longitude - origin.longitude);
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(toRadians(origin.latitude))
    * Math.cos(toRadians(trip.pickup_latitude))
    * Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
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

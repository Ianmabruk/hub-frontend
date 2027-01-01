import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { divIcon, latLngBounds, type LatLngTuple } from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import {
  ArrowLeft, ArrowRight, Box, Check, ChevronRight, FileText,
  MapPin, MapPinned, Package, Phone, ShieldCheck, Truck, UserRound, Weight, AlertCircle,
} from "lucide-react";
import { mapsApi } from "@/api/settings";
import { customerApi, type DeliveryQuote, type ParcelOrderInput, type SelectedParcelLocation } from "@/api/customer";
import { uploadsApi } from "@/api/uploads";
import { DeliveryVanAnimation } from "@/components/DeliveryVanAnimation";
import { VehicleBayStage } from "@/components/shipment/VehicleBayStage";
import { LocationAutocomplete } from "@/components/LocationAutocomplete";
import { useAuth } from "@/hooks/useAuth";
import { decodeGooglePolyline } from "@/utils/googlePolyline";
import type { VehicleType } from "@/types/shipment";
import { createShipmentState } from "@/utils/shipmentState";
import type { ParcelNegotiation, Trip } from "@/types";

export type ParcelMapPoint = { address: string; latitude: number | null; longitude: number | null };
type Point = SelectedParcelLocation;

const EMPTY_POINT: Point = { address: "", displayName: "", placeId: null, latitude: null, longitude: null };
const PARCEL_CATEGORIES = [
  { value: "documents", label: "Documents", detail: "Letters and envelopes", icon: FileText },
  { value: "small_package", label: "Small package", detail: "Compact everyday items", icon: Package },
  { value: "medium_package", label: "Medium package", detail: "Shoebox-size parcels", icon: Box },
  { value: "large_package", label: "Large package", detail: "Larger boxes", icon: Package },
  { value: "electronics", label: "Electronics", detail: "Devices and accessories", icon: ShieldCheck },
  { value: "fragile", label: "Fragile", detail: "Handle with extra care", icon: AlertCircle },
  { value: "clothing", label: "Clothing", detail: "Clothes and personal items", icon: UserRound },
  { value: "food", label: "Food", detail: "Food and perishables", icon: Truck },
  { value: "other", label: "Other", detail: "Describe your parcel", icon: Package },
] as const;
const PHONE_PATTERN = /^(?:\+254|0)(?:7|1)\d{8}$/;
const TRACKING_STEPS = [
  ["pending_negotiation", "Request submitted"],
  ["awaiting_operator", "Awaiting operator review"],
  ["counteroffered", "Counteroffer sent"],
  ["awaiting_driver", "Price agreed · awaiting driver"],
  ["driver_assigned", "Driver assigned"],
  ["pickup_in_progress", "Driver heading to pickup"],
  ["picked_up", "Parcel collected"],
  ["in_transit", "On the way"],
  ["delivered", "Delivered"],
] as const;
const DELIVERY_VEHICLES = [
  { value: "bicycle", label: "Bicycle", capacityKg: 15 },
  { value: "motorbike", label: "Motorbike", capacityKg: 30 },
  { value: "van", label: "Van", capacityKg: 1500 },
  { value: "truck", label: "Truck", capacityKg: 20000 },
] as const;

export function CustomerHomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const deliveries = useQuery({ queryKey: ["customer", "orders", 1], queryFn: () => customerApi.orders() });
  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "there";

  return (
    <PageShell eyebrow="Driver's Hub · Delivery" title={`Good to see you, ${firstName}`} subtitle="Send something across town, with the route and price confirmed up front.">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <section className="relative overflow-hidden rounded-[24px] bg-[#1E2024] p-5 text-white shadow-[0_8px_24px_rgba(17,19,21,0.12)] sm:p-7 lg:col-span-7">
          <div className="relative z-10 max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold text-white/80">
              <MapPin size={13} className="text-[#F5A623]" /> Nairobi deliveries
            </span>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-0.05em] sm:text-4xl">Send a parcel.<br />We’ll take it from here.</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">Choose your pickup and destination. Your price is calculated from the actual driving route.</p>
            <button type="button" onClick={() => navigate("/customer/send")} className="brand-btn mt-6 min-h-12">
              <Package size={17} /> Send a Parcel <ArrowRight size={16} />
            </button>
            <p className="mt-3 text-[10px] text-white/45">Route-based pricing · No weight surcharge</p>
          </div>
          <div aria-hidden="true" className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full border border-white/10 bg-white/[0.03]">
            <div className="absolute inset-8 rounded-full border border-white/10" />
            <div className="absolute inset-16 rounded-full border border-white/10" />
          </div>
        </section>

        <section className="rounded-[22px] border border-[#ECEEF2] bg-white p-4 shadow-[0_8px_24px_rgba(17,19,21,0.05)] lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-[#111315]">Recent deliveries</h2>
              <p className="mt-1 text-[10px] text-[#8E95A2]">Your latest parcel activity</p>
            </div>
            <Link to="/customer/orders" className="text-[10px] font-bold text-[#A06C11]">View all</Link>
          </div>
          {deliveries.isLoading ? <LoadingCard /> : deliveries.error ? (
            <ErrorNotice message={deliveries.error.message} />
          ) : deliveries.data?.items.length ? (
            <div className="mt-4 space-y-2.5">
              {deliveries.data.items.slice(0, 3).map((order) => <OrderCard key={order.id} order={order} />)}
            </div>
          ) : (
            <div className="mt-4 rounded-[18px] bg-[#F8F9FB] px-4 py-6 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF3D9] text-[#A06C11]"><Box size={18} /></span>
              <p className="mt-3 text-xs font-bold text-[#414852]">No deliveries yet</p>
              <p className="mt-1 text-[10px] text-[#9299A3]">Your orders will show here when you book one.</p>
            </div>
          )}
        </section>

        <section className="grid gap-3 sm:grid-cols-3 lg:col-span-12">
          <InfoCard icon={<MapPinned size={17} />} title="Real driving routes" detail="Google Maps routes, not straight-line estimates." />
          <InfoCard icon={<Weight size={17} />} title="Clear pricing" detail="Road-distance quote, with the final price agreed before driver assignment." />
          <InfoCard icon={<Truck size={17} />} title="Track your parcel" detail="Follow status updates from booking to delivery." />
        </section>
      </div>
    </PageShell>
  );
}

export function ParcelBookingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [pickup, setPickup] = useState<Point>(EMPTY_POINT);
  const [destination, setDestination] = useState<Point>(EMPTY_POINT);
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [category, setCategory] = useState<string>("");
  const [requiredVehicleCategory, setRequiredVehicleCategory] = useState<ParcelOrderInput["required_vehicle_category"]>();
  const [weight, setWeight] = useState("");
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [proposedPrice, setProposedPrice] = useState("");
  const [fragile, setFragile] = useState(false);
  const [senderName, setSenderName] = useState(user?.full_name || "");
  const [senderPhone, setSenderPhone] = useState(user?.phone_number || "");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [pickupInstructions, setPickupInstructions] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [orderReceivedId, setOrderReceivedId] = useState<number | null>(null);
  const idempotencyKey = useRef<string | null>(null);
  const lastAutoQuoteKey = useRef("");
  const selectedLocationIds = useRef({ pickup: pickup.placeId, destination: destination.placeId });
  selectedLocationIds.current = { pickup: pickup.placeId, destination: destination.placeId };

  const quoteMutation = useMutation({
    mutationFn: (places: { pickupPlaceId: string; destinationPlaceId: string }) => {
      return customerApi.quote({
        pickup_place_id: places.pickupPlaceId,
        destination_place_id: places.destinationPlaceId,
      });
    },
    onSuccess: (newQuote, places) => {
      if (
        selectedLocationIds.current.pickup !== places.pickupPlaceId
        || selectedLocationIds.current.destination !== places.destinationPlaceId
      ) return;
      setQuote(newQuote);
      setPickup({
        address: newQuote.pickup.address,
        displayName: newQuote.pickup.display_name,
        placeId: newQuote.pickup.place_id,
        latitude: newQuote.pickup.latitude,
        longitude: newQuote.pickup.longitude,
      });
      setDestination({
        address: newQuote.destination.address,
        displayName: newQuote.destination.display_name,
        placeId: newQuote.destination.place_id,
        latitude: newQuote.destination.latitude,
        longitude: newQuote.destination.longitude,
      });
      setProposedPrice(String(newQuote.delivery_fee_ksh));
      setFormError(null);
      setStep(1);
    },
    onError: (error, places) => {
      if (
        selectedLocationIds.current.pickup === places.pickupPlaceId
        && selectedLocationIds.current.destination === places.destinationPlaceId
      ) setFormError(error.message);
    },
  });
  const orderMutation = useMutation({
    mutationFn: async ({ body, photo }: { body: ParcelOrderInput; photo: File | null }) => {
      const photoUrl = photo ? (await uploadsApi.parcelPhoto(photo)).url : undefined;
      return customerApi.createOrder({ ...body, parcel_photo_url: photoUrl });
    },
    onSuccess: ({ order }) => {
      setOrderReceivedId(order.id);
      void queryClient.invalidateQueries({ queryKey: ["customer", "orders"] });
    },
    onError: (error) => {
      setFormError(error.message);
      if ("status" in error && error.status === 409) {
        setQuote(null);
        setStep(0);
      }
    },
  });
  useEffect(() => {
    if (orderReceivedId === null) return;
    const timer = window.setTimeout(
      () => navigate(`/customer/orders/${orderReceivedId}`),
      reduceMotion ? 1000 : 2100
    );
    return () => window.clearTimeout(timer);
  }, [navigate, orderReceivedId, reduceMotion]);
  const requestQuote = quoteMutation.mutate;
  useEffect(() => {
    if (!pickup.placeId || !destination.placeId) {
      lastAutoQuoteKey.current = "";
      return;
    }
    const key = `${pickup.placeId}\u0000${destination.placeId}`;
    if (lastAutoQuoteKey.current === key) return;
    lastAutoQuoteKey.current = key;
    requestQuote({
      pickupPlaceId: pickup.placeId,
      destinationPlaceId: destination.placeId,
    });
  }, [pickup.placeId, destination.placeId, requestQuote]);

  const setLocation = useCallback((target: "pickup" | "destination", point: Point) => {
    if (target === "pickup") setPickup(point);
    else setDestination(point);
    setQuote(null);
    setFormError(null);
  }, []);
  const setPickupLocation = useCallback((point: Point) => setLocation("pickup", point), [setLocation]);
  const setDestinationLocation = useCallback((point: Point) => setLocation("destination", point), [setLocation]);
  const useCurrentLocation = (target: "pickup" | "destination") => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Location access is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        try {
          void mapsApi.reverseGeocode(coords.latitude, coords.longitude).then((place) => {
            setLocation(target, {
              address: place.address,
              displayName: place.display_name,
              placeId: place.place_id,
              latitude: place.latitude,
              longitude: place.longitude,
            });
          }).catch(() => {
            setGeoError("Google Maps couldn’t identify this location. Search for an address instead.");
          });
        } catch {
          setGeoError("Google Maps couldn’t identify this location. Search for an address instead.");
        }
      },
      () => setGeoError("We couldn’t access your location. Allow location access or choose a place suggestion."),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  };
  const calculateRoute = () => {
    setFormError(null);
    if (!pickup.placeId || !destination.placeId) {
      setFormError("Choose both locations from the Google Places suggestions.");
      return;
    }
    lastAutoQuoteKey.current = `${pickup.placeId}\u0000${destination.placeId}`;
    requestQuote({
      pickupPlaceId: pickup.placeId,
      destinationPlaceId: destination.placeId,
    });
  };

  const validateParcel = () => {
    if (!category) return "Choose a parcel category.";
    if (!Number.isFinite(Number(weight)) || Number(weight) <= 0) return "Enter a parcel weight greater than zero.";
    if (!requiredVehicleCategory) return "Choose the required delivery vehicle.";
    const selectedVehicle = DELIVERY_VEHICLES.find(({ value }) => value === requiredVehicleCategory);
    if (!selectedVehicle || Number(weight) > selectedVehicle.capacityKg) {
      return "Choose a vehicle with enough capacity for this parcel.";
    }
    if (photoFile && photoFile.size > 10 * 1024 * 1024) return "Choose a parcel photo smaller than 10 MB.";
    return null;
  };
  const validateContacts = () => {
    if (senderName.trim().length < 2 || !PHONE_PATTERN.test(normalisePhone(senderPhone))) return "Enter a sender name and valid Kenyan phone number.";
    if (recipientName.trim().length < 2 || !PHONE_PATTERN.test(normalisePhone(recipientPhone))) return "Enter a recipient name and valid Kenyan phone number.";
    if (!deliveryInstructions.trim()) return "Add delivery instructions for the driver.";
    return null;
  };
  const nextStep = () => {
    setFormError(null);
    if (step === 1) {
      const error = validateParcel();
      if (error) return setFormError(error);
    }
    if (step === 2) {
      const error = validateContacts();
      if (error) return setFormError(error);
    }
    setStep((current) => Math.min(current + 1, 3));
  };
  const submitOrder = (event: FormEvent) => {
    event.preventDefault();
    const error = validateContacts() || validateParcel();
    if (error) return setFormError(error);
    if (!quote || pickup.latitude == null || pickup.longitude == null ||
        destination.latitude == null || destination.longitude == null ||
        !pickup.placeId || !destination.placeId) {
      setFormError("Recalculate the route before placing your order.");
      return;
    }
    if (
      !Number.isInteger(Number(proposedPrice))
      || Number(proposedPrice) < quote.minimum_delivery_fee_ksh
      || Number(proposedPrice) > quote.maximum_delivery_fee_ksh
    ) {
      setFormError(`Your offer must be between KSh ${quote.minimum_delivery_fee_ksh} and KSh ${quote.maximum_delivery_fee_ksh}.`);
      return;
    }
    if (!idempotencyKey.current) idempotencyKey.current = createRequestKey();
    setFormError(null);
    orderMutation.mutate({ body: {
      pickup_place_id: pickup.placeId,
      destination_place_id: destination.placeId,
      quote_token: quote.quote_token,
      idempotency_key: idempotencyKey.current,
      parcel_category: category,
      required_vehicle_category: requiredVehicleCategory,
      parcel_weight_kg: Number(weight),
      parcel_description: description.trim() || undefined,
      is_fragile: fragile || category === "fragile",
      sender_name: senderName.trim(),
      sender_phone: senderPhone.trim(),
      recipient_name: recipientName.trim(),
      recipient_phone: recipientPhone.trim(),
      pickup_instructions: pickupInstructions.trim() || undefined,
      delivery_instructions: deliveryInstructions.trim(),
      proposed_price_ksh: Number(proposedPrice),
    }, photo: photoFile });
  };

  if (orderReceivedId !== null) {
    return (
      <main className="fixed inset-0 z-[100] flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#F4A62A] px-6 text-[#111315]">
        <div className="w-full max-w-3xl">
          <DeliveryVanAnimation confirmationText="Order received" />
          <button
            type="button"
            onClick={() => navigate(`/customer/orders/${orderReceivedId}`)}
            className="mx-auto mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[16px] bg-[#111315] px-6 text-sm font-bold text-white shadow-[0_12px_28px_rgba(17,19,21,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            View request <ArrowRight size={16} />
          </button>
        </div>
      </main>
    );
  }

  return (
    <PageShell eyebrow="Parcel booking" title="Send a parcel" subtitle="Share the route and your offer. We’ll confirm an agreed price before assigning a driver.">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <section className="min-w-0 rounded-[22px] border border-[#ECEEF2] bg-white p-4 shadow-[0_8px_24px_rgba(17,19,21,0.05)] sm:p-6">
          <div className="mb-6 grid grid-cols-4 gap-2">
            {["Route", "Parcel", "Contacts", "Review"].map((label, index) => (
              <button key={label} type="button" onClick={() => index < step && setStep(index)} className="text-left" aria-current={step === index ? "step" : undefined}>
                <span className={`mb-2 block h-1 rounded-full ${index <= step ? "bg-[#F5A623]" : "bg-[#ECEEF2]"}`} />
                <span className={`text-[9px] font-semibold sm:text-[10px] ${index === step ? "text-[#111315]" : "text-[#9299A3]"}`}>{index + 1}. {label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
              {step === 0 && (
                <div>
                  <h2 className="text-base font-extrabold text-[#111315]">Where should we go?</h2>
                  <p className="mt-1 text-xs text-[#737B86]">Choose a suggested address or use your current position.</p>
                  <div className="mt-5 space-y-4">
                    <LocationField label="Pickup location" icon="P" placeholder="Enter pickup location (e.g. Nairobi, Lang'ata)" value={pickup} onChange={setPickupLocation} onUseCurrent={() => useCurrentLocation("pickup")} />
                    <LocationField label="Delivery location" icon="D" placeholder="Enter delivery destination (e.g. Nakuru)" value={destination} onChange={setDestinationLocation} onUseCurrent={() => useCurrentLocation("destination")} />
                  </div>
                  {geoError && <p role="alert" className="mt-2 text-[10px] text-red-700">{geoError}</p>}
                  <p className="mt-3 rounded-xl border border-[#F2D9A9] bg-[#FFFCF5] p-3 text-[10px] leading-5 text-[#78520E]">
                    The interactive road map and server-verified route update automatically after both locations are selected.
                  </p>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="text-base font-extrabold text-[#111315]">What are you sending?</h2>
                  <p className="mt-1 text-xs text-[#737B86]">Choose one category and tell us the parcel weight.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PARCEL_CATEGORIES.map(({ value, label, detail, icon: Icon }) => (
                      <button key={value} type="button" onClick={() => { setCategory(value); if (value === "fragile") setFragile(true); }} aria-pressed={category === value} className={`rounded-[16px] border p-3 text-left transition ${category === value ? "border-[#F5A623] bg-[#FFF8E9] shadow-[0_4px_14px_rgba(245,166,35,0.15)]" : "border-[#ECEEF2] bg-white hover:bg-[#F8F9FB]"}`}>
                        <Icon size={17} className={category === value ? "text-[#A06C11]" : "text-[#737B86]"} />
                        <span className="mt-2 block text-[10px] font-bold text-[#111315]">{label}</span>
                        <span className="mt-1 block text-[9px] leading-4 text-[#9299A3]">{detail}</span>
                      </button>
                    ))}
                  </div>
                  <label className="mt-4 block">
                    <span className="mb-1.5 block text-[10px] font-semibold text-[#515965]">Parcel Weight (kg)</span>
                    <input type="number" min="0.01" step="0.1" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} className="input-field" placeholder="e.g. 0.5" />
                  </label>
                  <fieldset className="mt-4">
                    <legend className="mb-2 text-[10px] font-semibold text-[#515965]">Required delivery vehicle</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {DELIVERY_VEHICLES.map(({ value, label, capacityKg }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={requiredVehicleCategory === value}
                          onClick={() => setRequiredVehicleCategory(value)}
                          className={`rounded-xl border px-3 py-2 text-left transition ${
                            requiredVehicleCategory === value
                              ? "border-[#F5A623] bg-[#FFF8E9]"
                              : "border-[#ECEEF2] bg-white hover:bg-[#F8F9FB]"
                          }`}
                        >
                          <span className="block text-[10px] font-bold text-[#111315]">{label}</span>
                          <span className="mt-0.5 block text-[9px] text-[#737B86]">Up to {capacityKg.toLocaleString()} kg</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="mt-3 block">
                    <span className="mb-1.5 block text-[10px] font-semibold text-[#515965]">Parcel description <span className="font-normal text-[#9299A3]">(optional)</span></span>
                    <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={4000} rows={3} className="input-field resize-y" placeholder="Describe the contents for your driver" />
                  </label>
                  <label className="mt-3 block">
                    <span className="mb-1.5 block text-[10px] font-semibold text-[#515965]">Parcel photo <span className="font-normal text-[#9299A3]">(optional)</span></span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setPhotoFile(event.target.files?.[0] || null)} className="block w-full text-[10px] text-[#515965] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF3D9] file:px-3 file:py-2 file:text-[10px] file:font-bold file:text-[#78520E]" />
                    {photoFile && <span className="mt-1 block truncate text-[9px] text-[#737B86]">{photoFile.name}</span>}
                  </label>
                  <label className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[#515965]">
                    <input type="checkbox" checked={fragile || category === "fragile"} disabled={category === "fragile"} onChange={(event) => setFragile(event.target.checked)} className="h-4 w-4 rounded accent-[#F5A623] disabled:opacity-70" />
                    This parcel needs fragile handling
                  </label>
                  <p className="mt-3 rounded-xl bg-[#F8F9FB] p-3 text-[10px] leading-4 text-[#737B86]">Weight is recorded for the driver; it does not add a surcharge. Delivery is priced only by driving distance.</p>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-base font-extrabold text-[#111315]">Who’s sending and receiving?</h2>
                  <p className="mt-1 text-xs text-[#737B86]">We’ll use these details to coordinate the handoff.</p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <ContactFields title="Sender" name={senderName} phone={senderPhone} setName={setSenderName} setPhone={setSenderPhone} />
                    <ContactFields title="Recipient" name={recipientName} phone={recipientPhone} setName={setRecipientName} setPhone={setRecipientPhone} />
                  </div>
                  <label className="mt-4 block">
                    <span className="mb-1.5 block text-[10px] font-semibold text-[#515965]">Pickup instructions <span className="font-normal text-[#9299A3]">(optional)</span></span>
                    <textarea value={pickupInstructions} onChange={(event) => setPickupInstructions(event.target.value)} maxLength={4000} rows={2} className="input-field resize-y" placeholder="Gate code, building, or meeting point" />
                  </label>
                  <label className="mt-3 block">
                    <span className="mb-1.5 block text-[10px] font-semibold text-[#515965]">Delivery instructions</span>
                    <textarea value={deliveryInstructions} onChange={(event) => setDeliveryInstructions(event.target.value)} maxLength={4000} rows={2} className="input-field resize-y" placeholder="How should the driver hand over the parcel?" required />
                  </label>
                </div>
              )}

              {step === 3 && quote && (
                <form onSubmit={submitOrder}>
                  <h2 className="text-base font-extrabold text-[#111315]">Review your delivery request</h2>
                  <p className="mt-1 text-xs text-[#737B86]">The initial price is calculated from the verified Google Maps route. Drivers can counter within the 10% price range.</p>
                  <div className="mt-4 space-y-3 rounded-[18px] bg-[#F8F9FB] p-4">
                    <SummaryRoute label="Pickup" address={pickup.address} marker="P" />
                    <SummaryRoute label="Delivery" address={destination.address} marker="D" />
                    <div className="grid grid-cols-2 gap-3 border-t border-[#E8EAED] pt-3">
                      <SummaryItem label="Parcel" value={categoryLabel(category)} />
                      <SummaryItem label="Weight" value={`${weight} kg`} />
                      <SummaryItem label="Vehicle" value={requiredVehicleCategory || "—"} />
                      <SummaryItem label="Sender" value={`${senderName} · ${senderPhone}`} />
                      <SummaryItem label="Recipient" value={`${recipientName} · ${recipientPhone}`} />
                    </div>
                    {description && <SummaryItem label="Description" value={description} />}
                    {fragile && <p className="rounded-lg bg-[#FFF3D9] px-2.5 py-2 text-[10px] font-semibold text-[#78520E]">Fragile item · handle with care</p>}
                  </div>
                  <div className="mt-4 rounded-[18px] border border-[#ECEEF2] bg-white p-4">
                    <div className="flex items-center justify-between text-[11px] text-[#737B86]"><span>Actual road distance</span><span className="font-semibold text-[#111315]">{Number(quote.distance_miles).toFixed(2)} mi</span></div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#737B86]"><span>Billable distance</span><span className="font-semibold text-[#111315]">{quote.billable_miles} {quote.billable_miles === 1 ? "mile" : "miles"}</span></div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#737B86]"><span>Rate</span><span className="font-semibold text-[#111315]">KSh {quote.rate_per_mile_ksh} / started mile</span></div>
                    <div className="my-3 border-t border-dashed border-[#ECEEF2]" />
                    <div className="flex items-center justify-between"><span className="text-xs font-bold text-[#111315]">Calculated price</span><span className="text-lg font-extrabold tracking-tight text-[#111315]">{formatKsh(quote.delivery_fee_ksh)}</span></div>
                    <p className="mt-1 text-[9px] text-[#9299A3]">About {formatDuration(quote.duration_seconds)} by road · No extra weight fee</p>
                    <label className="mt-4 block border-t border-[#ECEEF2] pt-3">
                      <span className="mb-1.5 block text-[10px] font-semibold text-[#515965]">Your offer (KSh)</span>
                      <input type="number" min={quote.minimum_delivery_fee_ksh} max={quote.maximum_delivery_fee_ksh} step="1" inputMode="numeric" value={proposedPrice} onChange={(event) => setProposedPrice(event.target.value)} className="input-field" required />
                      <span className="mt-1 block text-[9px] text-[#9299A3]">
                        Price range: {formatKsh(quote.minimum_delivery_fee_ksh)}–{formatKsh(quote.maximum_delivery_fee_ksh)}
                      </span>
                    </label>
                  </div>
                  <button type="submit" disabled={orderMutation.isPending} className="brand-btn mt-4 min-h-12 w-full">
                    {orderMutation.isPending ? (photoFile ? "Uploading photo and sending…" : "Sending request…") : "Send for price review"} <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          {formError && <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[11px] font-medium text-red-700">{formError}</p>}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F0F1F4] pt-4">
            {step > 0 ? (
              <button type="button" onClick={() => { setFormError(null); setStep((current) => current - 1); }} className="outline-btn min-h-11 px-4 py-2.5 text-xs"><ArrowLeft size={14} /> Back</button>
            ) : <span />}
            {step === 0 ? (
              <button type="button" onClick={calculateRoute} disabled={quoteMutation.isPending} className="brand-btn min-h-11 px-4 py-2.5 text-xs">
                {quoteMutation.isPending ? "Calculating route…" : "Calculate route"} <ArrowRight size={14} />
              </button>
            ) : step < 3 ? (
              <button type="button" onClick={nextStep} className="brand-btn min-h-11 px-4 py-2.5 text-xs">Continue <ArrowRight size={14} /></button>
            ) : null}
          </div>
        </section>

        <aside className="min-w-0 space-y-4">
          <section className="overflow-hidden rounded-[22px] border border-[#ECEEF2] bg-white p-2 shadow-[0_8px_24px_rgba(17,19,21,0.05)]">
            <div className="h-[280px] overflow-hidden rounded-[16px] sm:h-[360px] xl:h-[440px]">
              <ParcelRouteMap pickup={pickup} destination={destination} routePolyline={quote?.route_polyline || null} />
            </div>
          </section>
          {quote ? (
            <section className="rounded-[20px] bg-[#1E2024] p-4 text-white shadow-[0_8px_22px_rgba(17,19,21,0.12)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] text-white/60">Verified Google driving route</p>
                  <p className="mt-1 text-xl font-extrabold">{Number(quote.distance_miles).toFixed(2)} road miles</p>
                </div>
                <span className="rounded-[13px] bg-[#F5A623] px-3 py-2 text-sm font-extrabold text-[#111315]">{formatKsh(quote.delivery_fee_ksh)}</span>
              </div>
              <p className="mt-2 text-[10px] text-white/55">{quote.billable_miles} billable {quote.billable_miles === 1 ? "mile" : "miles"} · KSh {quote.rate_per_mile_ksh} per started mile · {formatDuration(quote.duration_seconds)}</p>
            </section>
          ) : (
            <section className="rounded-[20px] border border-[#ECEEF2] bg-white p-4">
              <p className="text-xs font-bold text-[#111315]">Route and price</p>
              <p className="mt-1 text-[10px] leading-4 text-[#737B86]">Select both confirmed locations to automatically calculate the actual driving route and delivery fee.</p>
            </section>
          )}
        </aside>
      </div>
    </PageShell>
  );
}

export function CustomerOrdersPage() {
  const orders = useQuery({
    queryKey: ["customer", "orders", 1],
    queryFn: () => customerApi.orders(),
    refetchInterval: 15000,
  });
  return (
    <PageShell eyebrow="Your deliveries" title="My deliveries" subtitle="Order status refreshes automatically while you’re here.">
      <div className="mx-auto max-w-[1000px] space-y-3">
        {orders.isLoading ? <LoadingCard /> : orders.error ? <ErrorNotice message={orders.error.message} /> : orders.data?.items.length ? (
          orders.data.items.map((order) => <OrderCard key={order.id} order={order} />)
        ) : (
          <EmptyState title="No deliveries yet" detail="When you place a parcel order, its tracking status will appear here." action={<Link to="/customer/send" className="brand-btn mt-4">Send a Parcel <ArrowRight size={15} /></Link>} />
        )}
      </div>
    </PageShell>
  );
}

export function CustomerTrackingPage() {
  const navigate = useNavigate();
  const { reference } = useParams();
  const [referenceInput, setReferenceInput] = useState(reference || "");
  useEffect(() => setReferenceInput(reference || ""), [reference]);
  const tracking = useQuery({
    queryKey: ["customer", "track", reference],
    queryFn: () => customerApi.track(reference || ""),
    enabled: !!reference,
    refetchInterval: reference ? 15000 : false,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const code = referenceInput.trim().toUpperCase();
    if (code) navigate(`/customer/track/${encodeURIComponent(code)}`);
  };

  return (
    <PageShell eyebrow="Parcel tracking" title="Track an order" subtitle="Enter the delivery reference from your confirmation.">
      <div className="mx-auto max-w-[1000px] space-y-4">
        <form onSubmit={submit} className="flex flex-col gap-2 rounded-[20px] border border-[#ECEEF2] bg-white p-3 shadow-[0_5px_18px_rgba(17,19,21,0.04)] sm:flex-row">
          <input value={referenceInput} onChange={(event) => setReferenceInput(event.target.value)} className="input-field min-w-0 flex-1" placeholder="e.g. ZD-261228-AB12CD34" aria-label="Order reference" />
          <button type="submit" disabled={!referenceInput.trim()} className="brand-btn min-h-11 px-4 py-2.5 text-xs"><MapPinned size={15} /> Track</button>
        </form>
        {!reference && <CustomerOrdersPageCompact />}
        {tracking.isLoading && reference && <LoadingCard />}
        {tracking.error && <ErrorNotice message={tracking.error.message} />}
        {tracking.data && <TrackingDetail order={tracking.data.order} negotiation={tracking.data.negotiation} driverName={tracking.data.driver?.full_name || null} onRetryRoute={() => tracking.refetch()} />}
      </div>
    </PageShell>
  );
}

export function CustomerOrderDetailPage() {
  const { orderId } = useParams();
  const parsedId = Number(orderId);
  const order = useQuery({
    queryKey: ["customer", "order", parsedId],
    queryFn: () => customerApi.order(parsedId),
    enabled: Number.isInteger(parsedId) && parsedId > 0,
    refetchInterval: 15000,
  });
  return (
    <PageShell eyebrow="Delivery tracking" title="Your parcel" subtitle="We’ll refresh delivery progress automatically.">
      <div className="mx-auto max-w-[1000px]">
        {order.isLoading ? <LoadingCard /> : order.error ? <ErrorNotice message={order.error.message} /> : order.data ? (
          <TrackingDetail order={order.data.order} negotiation={order.data.negotiation} driverName={order.data.driver?.full_name || null} onRetryRoute={() => order.refetch()} />
        ) : <ErrorNotice message="Delivery not found." />}
      </div>
    </PageShell>
  );
}

export function CustomerProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <PageShell eyebrow="Your account" title="Profile" subtitle="The details attached to your customer account.">
      <div className="mx-auto max-w-[720px] space-y-4">
        <section className="rounded-[22px] border border-[#ECEEF2] bg-white p-5 shadow-[0_8px_24px_rgba(17,19,21,0.05)]">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF3D9] text-[#A06C11]"><UserRound size={20} /></span>
            <div>
              <h2 className="text-sm font-extrabold text-[#111315]">{user?.full_name || "Customer"}</h2>
              <p className="mt-1 text-[10px] text-[#737B86]">{user?.email}</p>
            </div>
          </div>
          {user?.phone_number && <p className="mt-4 flex items-center gap-2 border-t border-[#F0F1F4] pt-4 text-xs text-[#515965]"><Phone size={14} /> {user.phone_number}</p>}
        </section>
        <button type="button" onClick={() => { logout(); navigate("/", { replace: true }); }} className="outline-btn w-full text-xs">Sign out</button>
      </div>
    </PageShell>
  );
}

function CustomerOrdersPageCompact() {
  const orders = useQuery({ queryKey: ["customer", "orders", 1], queryFn: () => customerApi.orders() });
  if (orders.isLoading || !orders.data?.items.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="px-1 text-xs font-bold text-[#111315]">Your recent orders</h2>
      {orders.data.items.slice(0, 5).map((order) => <OrderCard key={order.id} order={order} />)}
    </section>
  );
}

function TrackingDetail({ order, negotiation, driverName, onRetryRoute }: {
  order: Trip;
  negotiation: ParcelNegotiation;
  driverName: string | null;
  onRetryRoute?: () => void;
}) {
  const [dispatchStarted, setDispatchStarted] = useState(false);
  const [dispatchVehicle, setDispatchVehicle] = useState<VehicleType>("van");
  const canStartDispatch = !!order.confirmed_at && order.trip_status !== "cancelled";
  const dispatchShipment = dispatchStarted
    ? createShipmentState(order, dispatchVehicle, { isNew: true, previewLoaded: true })
    : null;
  const [pickup, destination] = useMemo(() => [
    { address: order.pickup_location, latitude: order.pickup_latitude, longitude: order.pickup_longitude },
    { address: order.destination, latitude: order.destination_latitude, longitude: order.destination_longitude },
  ], [order]);
  const normalizedStatus: Trip["trip_status"] = ({
    requested: "pending_negotiation",
    available: "awaiting_driver",
    accepted: "driver_assigned",
    arrived: "pickup_in_progress",
    in_progress: "in_transit",
    completed: "delivered",
  } as Partial<Record<Trip["trip_status"], Trip["trip_status"]>>)[order.trip_status] || order.trip_status;
  const activeIndex = TRACKING_STEPS.findIndex(([status]) => status === normalizedStatus);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.85fr)]">
      <section className="overflow-hidden rounded-[22px] border border-[#ECEEF2] bg-white p-2 shadow-[0_8px_24px_rgba(17,19,21,0.05)]">
        <div className="h-[300px] overflow-hidden rounded-[16px] sm:h-[430px]">
          <ParcelRouteMap pickup={pickup} destination={destination} routePolyline={order.route_polyline} />
        </div>
      </section>
      <section className="space-y-4">
        <div className="rounded-[22px] bg-[#1E2024] p-5 text-white shadow-[0_8px_22px_rgba(17,19,21,0.12)]">
          <p className="text-[10px] text-white/55">Order reference</p>
          <p className="mt-1 text-lg font-extrabold">{order.order_reference || `#${order.id}`}</p>
          <span className="mt-3 inline-flex rounded-full bg-[#F5A623] px-3 py-1.5 text-[10px] font-bold capitalize text-[#111315]">{order.trip_status.replace(/_/g, " ")}</span>
          <p className="mt-3 text-[10px] text-white/65">
            {order.distance_miles?.toFixed(2)} road miles
            {order.billable_miles != null ? ` · ${order.billable_miles} billable miles` : ""}
            {" · calculated "}{formatKsh(order.original_delivery_fee_ksh ?? order.delivery_fee_ksh ?? 0)}
          </p>
          {order.agreed_delivery_fee_ksh != null && <p className="mt-1 text-[10px] font-semibold text-white">Agreed delivery fee · {formatKsh(order.agreed_delivery_fee_ksh)}</p>}
        </div>
        {order.parcel_photo_url && <img src={order.parcel_photo_url} alt="Customer-provided parcel" className="max-h-60 w-full rounded-[18px] border border-[#ECEEF2] object-cover" />}
        {canStartDispatch && (
          <section className="space-y-3 rounded-[20px] border border-[#F2D9A9] bg-[#FFFCF5] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8A5E12]">Price accepted</p>
                <p className="mt-1 text-xs font-extrabold text-[#111315]">
                  {dispatchStarted ? "Your parcel is in the dispatch preview" : "Ready to prepare your dispatch"}
                </p>
                <p className="mt-1 text-[10px] leading-4 text-[#737B86]">
                  {dispatchStarted
                    ? "The highlighted parcel is a preview; your driver confirms physical pickup."
                    : "Preview the vehicle bay and live route before your driver collects the parcel."}
                </p>
              </div>
              {!dispatchStarted && (
                <button
                  type="button"
                  onClick={() => setDispatchStarted(true)}
                  className="brand-btn min-h-10 shrink-0 px-4 py-2 text-[10px]"
                >
                  <Package size={14} /> Send Parcel <ArrowRight size={14} />
                </button>
              )}
            </div>
            {dispatchShipment && (
              <VehicleBayStage
                shipment={dispatchShipment}
                mode="user-dispatch"
                vehicleType={dispatchVehicle}
                onVehicleTypeChange={setDispatchVehicle}
                onRetryRoute={onRetryRoute}
              />
            )}
          </section>
        )}
        <CustomerNegotiationPanel order={order} negotiation={negotiation} />
        {driverName && (
          <div className="rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
            <p className="text-[10px] text-[#9299A3]">Your driver</p>
            <p className="mt-1 text-sm font-bold text-[#111315]">{driverName}</p>
            <p className="mt-1 text-[9px] text-[#737B86]">Driver contact details are not shown here.</p>
          </div>
        )}
        <div className="rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
          <h2 className="text-xs font-extrabold text-[#111315]">Delivery progress</h2>
          <div className="mt-4 space-y-0">
            <TimelineItem label="Order received" detail={formatDate(order.created_at)} active={order.trip_status !== "cancelled"} done={order.trip_status !== "cancelled"} />
            {TRACKING_STEPS.map(([status, label], index) => (
              <TimelineItem key={status} label={label} detail={status === normalizedStatus ? "Current status" : undefined} active={order.trip_status !== "cancelled"} done={activeIndex >= index} current={status === normalizedStatus} last={index === TRACKING_STEPS.length - 1} />
            ))}
            {order.trip_status === "cancelled" && <TimelineItem label="Cancelled" active done last />}
          </div>
        </div>
      </section>
    </div>
  );
}

function CustomerNegotiationPanel({ order, negotiation }: {
  order: Trip;
  negotiation: ParcelNegotiation;
}) {
  const queryClient = useQueryClient();
  const [counterAmount, setCounterAmount] = useState("");
  const [selectedNegotiationId, setSelectedNegotiationId] = useState<number | null>(null);
  const negotiations = order.negotiations?.length ? order.negotiations : [negotiation];
  const driverNegotiations = negotiations.filter((item) => item.driver_id != null);
  const selectedNegotiation = negotiations.find((item) => item.id === selectedNegotiationId) || negotiation;
  const currentOffer = selectedNegotiation.current_offer;
  const isOpen = !order.confirmed_at && order.trip_status !== "cancelled";
  const canRespond = isOpen && selectedNegotiation.status === "open" && currentOffer?.actor_role === "driver";
  const mutation = useMutation({
    mutationFn: (action: { action: "accept" | "counteroffer" | "reject"; amount_ksh?: number }) =>
      customerApi.negotiate(order.id, {
        ...action,
        ...(selectedNegotiation.id == null ? {} : { negotiation_id: selectedNegotiation.id }),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["customer", "order", order.id] }),
        queryClient.invalidateQueries({ queryKey: ["customer", "track", order.order_reference] }),
        queryClient.invalidateQueries({ queryKey: ["customer", "orders"] }),
      ]);
    },
  });
  const publishQuest = useMutation({
    mutationFn: () => {
      if (selectedNegotiation.id == null) throw new Error("An agreed price must be selected before publishing.");
      return customerApi.publishQuest(order.id, selectedNegotiation.id);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["customer", "order", order.id] }),
        queryClient.invalidateQueries({ queryKey: ["customer", "track", order.order_reference] }),
        queryClient.invalidateQueries({ queryKey: ["customer", "orders"] }),
        queryClient.invalidateQueries({ queryKey: ["customer", "notifications"] }),
      ]);
    },
  });
  useEffect(() => {
    setCounterAmount(currentOffer?.amount_ksh == null ? "" : String(currentOffer.amount_ksh));
  }, [currentOffer?.id, currentOffer?.amount_ksh]);

  const submitCounter = () => {
    const amount = Number(counterAmount);
    if (Number.isInteger(amount) && amount > 0 && amount <= 1_000_000) {
      mutation.mutate({ action: "counteroffer", amount_ksh: amount });
    }
  };

  return (
    <section className="rounded-[20px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xs font-extrabold text-[#111315]">Price negotiation</h2>
          <p className="mt-1 text-[10px] text-[#737B86]">
            Calculated at {formatKsh(order.rate_per_mile_ksh ?? 0)} per started driving mile · weight adds no fee.
          </p>
        </div>
        {order.confirmed_at && <span className="rounded-full bg-green-50 px-2.5 py-1 text-[9px] font-bold text-green-800">Agreed</span>}
      </div>
      {currentOffer ? (
        <div className="mt-3 rounded-[14px] bg-[#F8F9FB] p-3">
          <p className="text-[9px] text-[#737B86]">
            {currentOffer.action === "accept"
              ? "Accepted driver offer"
              : `Current ${currentOffer.actor_role === "customer" ? "customer" : currentOffer.actor_role} offer`}
          </p>
          <p className="mt-1 text-lg font-extrabold text-[#111315]">{formatKsh(currentOffer.amount_ksh || 0)}</p>
          {selectedNegotiation.awaiting_role && isOpen && (
            <p className="mt-1 text-[9px] text-[#737B86]">Awaiting {selectedNegotiation.awaiting_role} response.</p>
          )}
        </div>
      ) : <p className="mt-3 text-[10px] text-[#737B86]">No offer has been recorded yet.</p>}

      {driverNegotiations.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Driver offers">
          {driverNegotiations.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === selectedNegotiation.id}
              onClick={() => setSelectedNegotiationId(item.id)}
              className={`rounded-full border px-3 py-1.5 text-[9px] font-semibold ${
                item.id === selectedNegotiation.id
                  ? "border-[#F5A623] bg-[#FFF3D9] text-[#78520E]"
                  : "border-[#ECEEF2] bg-white text-[#515965]"
              }`}
            >
              {item.driver_name || "Driver"} · {formatKsh(item.current_offer?.amount_ksh ?? 0)}
            </button>
          ))}
        </div>
      )}

      {canRespond && (
        <div className="mt-3 space-y-2">
          <button type="button" onClick={() => mutation.mutate({ action: "accept" })} disabled={mutation.isPending} className="brand-btn min-h-10 w-full py-2 text-[10px]">
            <Check size={14} /> Accept {formatKsh(currentOffer?.amount_ksh || 0)}
          </button>
          <div className="flex gap-2">
            <input type="number" min="1" max="1000000" step="1" inputMode="numeric" value={counterAmount} onChange={(event) => setCounterAmount(event.target.value)} className="input-field min-w-0 flex-1" aria-label="Counteroffer in Kenyan shillings" />
            <button type="button" onClick={submitCounter} disabled={mutation.isPending || !counterAmount} className="outline-btn px-3 text-[10px]">Counter</button>
          </div>
          <button type="button" onClick={() => mutation.mutate({ action: "reject" })} disabled={mutation.isPending} className="w-full py-2 text-[10px] font-semibold text-red-700">Reject offer</button>
        </div>
      )}
      {isOpen && order.trip_status === "requested" && selectedNegotiation.status === "agreed" && !order.driver_id && (
        <div className="mt-3 rounded-[14px] border border-[#F2D9A9] bg-[#FFFCF5] p-3">
          <p className="text-[10px] font-semibold text-[#78520E]">
            The price is agreed. Publish the request so an eligible, verified driver can accept it.
          </p>
          <button
            type="button"
            onClick={() => publishQuest.mutate()}
            disabled={publishQuest.isPending || selectedNegotiation.id == null}
            className="brand-btn mt-3 min-h-10 w-full py-2 text-[10px]"
          >
            {publishQuest.isPending ? "Publishing quest…" : "Publish delivery quest"}
          </button>
        </div>
      )}
      {order.trip_status === "available" && (
        <p role="status" className="mt-3 rounded-[14px] border border-green-100 bg-green-50 p-3 text-[10px] text-green-800">
          Your agreed-price request is published. The first eligible verified driver to accept will be assigned.
        </p>
      )}
      {mutation.error && <p role="alert" className="mt-2 text-[10px] text-red-700">{mutation.error.message}</p>}
      {publishQuest.error && <p role="alert" className="mt-2 text-[10px] text-red-700">{publishQuest.error.message}</p>}

      {selectedNegotiation.history.length > 0 && (
        <ol className="mt-4 space-y-2 border-t border-[#ECEEF2] pt-3">
          {selectedNegotiation.history.map((event) => (
            <li key={event.id} className="flex items-start justify-between gap-3 text-[9px]">
              <span className="text-[#515965]">
                {event.actor_role === "customer" ? "You" : event.actor_role === "driver" ? "Driver" : "Operator"} {event.action.replace(/_/g, " ")}
                {event.amount_ksh != null ? ` · ${formatKsh(event.amount_ksh)}` : ""}
              </span>
              <time className="shrink-0 text-[#9299A3]" dateTime={event.created_at}>{formatDate(event.created_at)}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function ParcelRouteMap({
  pickup,
  destination,
  routePolyline,
}: {
  pickup: ParcelMapPoint;
  destination: ParcelMapPoint;
  routePolyline: string | null;
}) {
  const pickupPosition = useMemo(
    () => mapPosition(pickup),
    [pickup.latitude, pickup.longitude],
  );
  const destinationPosition = useMemo(
    () => mapPosition(destination),
    [destination.latitude, destination.longitude],
  );
  const decodedRoute = useMemo(() => {
    if (!routePolyline) return { points: [] as LatLngTuple[], invalid: false };
    try {
      return { points: decodeGooglePolyline(routePolyline), invalid: false };
    } catch {
      return { points: [] as LatLngTuple[], invalid: true };
    }
  }, [routePolyline]);
  const fitPoints = useMemo(
    () => [...decodedRoute.points, ...(pickupPosition ? [pickupPosition] : []), ...(destinationPosition ? [destinationPosition] : [])],
    [decodedRoute.points, pickupPosition, destinationPosition],
  );
  const initialCenter: LatLngTuple = pickupPosition || destinationPosition || [-1.2864, 36.8172];
  return (
    <div className="relative h-full w-full bg-[#F3F4F6]">
      <MapContainer center={initialCenter} zoom={12} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        {pickupPosition && <Marker position={pickupPosition} icon={PICKUP_MARKER} title="Pickup location" />}
        {destinationPosition && <Marker position={destinationPosition} icon={DESTINATION_MARKER} title="Delivery destination" />}
        {decodedRoute.points.length > 1 && <Polyline positions={decodedRoute.points} pathOptions={{ color: "#F5A623", weight: 5, opacity: 0.9 }} />}
        <FitRouteBounds points={fitPoints} />
      </MapContainer>
      <div className="pointer-events-none absolute left-3 top-3 z-[1000] rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-[10px] font-bold text-[#414852] shadow-sm">
        {decodedRoute.points.length > 1 ? "Google driving route" : "Interactive street map"}
      </div>
      {decodedRoute.invalid && (
        <p role="alert" className="absolute bottom-8 left-3 z-[1000] rounded-lg bg-white/95 px-3 py-2 text-[10px] text-red-700 shadow-sm">
          Route geometry could not be displayed.
        </p>
      )}
    </div>
  );
}

const PICKUP_MARKER = divIcon({
  className: "",
  html: '<div style="width:30px;height:30px;border:3px solid white;border-radius:50%;background:#F5A623;box-shadow:0 2px 8px #11131555;display:flex;align-items:center;justify-content:center;color:#111315;font-size:12px;font-weight:800">P</div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});
const DESTINATION_MARKER = divIcon({
  className: "",
  html: '<div style="width:30px;height:30px;border:3px solid white;border-radius:50%;background:#405789;box-shadow:0 2px 8px #11131555;display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:800">D</div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function mapPosition(point: ParcelMapPoint): LatLngTuple | null {
  const { latitude, longitude } = point;
  if (
    latitude == null || longitude == null
    || !Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
  ) return null;
  return [latitude, longitude];
}

function FitRouteBounds({ points }: { points: LatLngTuple[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 14);
    else if (points.length > 1) map.fitBounds(latLngBounds(points), { padding: [32, 32], maxZoom: 15 });
  }, [map, points]);
  return null;
}

function LocationField({
  label,
  icon,
  placeholder,
  value,
  onChange,
  onUseCurrent,
}: {
  label: string;
  icon: string;
  placeholder: string;
  value: Point;
  onChange: (point: Point) => void;
  onUseCurrent: () => void;
}) {
  return (
    <div className="relative">
      <label className="mb-1.5 block text-[10px] font-semibold text-[#515965]">{label}</label>
      <div className="flex gap-2">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] text-xs font-extrabold ${icon === "P" ? "bg-[#FFF3D9] text-[#8A5E12]" : "bg-[#EEF3FF] text-[#405789]"}`}>{icon}</span>
        <LocationAutocomplete
          label={label}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onUseCurrent={onUseCurrent}
        />
      </div>
    </div>
  );
}

function ContactFields({ title, name, phone, setName, setPhone }: {
  title: string;
  name: string;
  phone: string;
  setName: (value: string) => void;
  setPhone: (value: string) => void;
}) {
  return (
    <div className="rounded-[17px] bg-[#F8F9FB] p-3">
      <h3 className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#A06C11]">{title}</h3>
      <label className="mb-3 block">
        <span className="mb-1 block text-[9px] font-semibold text-[#68707C]">Full name</span>
        <input value={name} onChange={(event) => setName(event.target.value)} className="input-field py-2.5 text-xs" autoComplete="name" required />
      </label>
      <label className="block">
        <span className="mb-1 block text-[9px] font-semibold text-[#68707C]">Kenyan phone number</span>
        <input value={phone} onChange={(event) => setPhone(event.target.value)} className="input-field py-2.5 text-xs" type="tel" placeholder="+254 7XX XXX XXX" autoComplete="tel" required />
      </label>
    </div>
  );
}

function OrderCard({ order }: { order: Trip }) {
  return (
    <Link to={`/customer/orders/${order.id}`} className="block rounded-[19px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_9px_22px_rgba(17,19,21,0.08)]">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#FFF3D9] text-[#A06C11]"><Package size={16} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-xs font-extrabold text-[#111315]">{order.order_reference || `Delivery #${order.id}`}</p>
            <span className="shrink-0 rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[9px] font-semibold capitalize text-[#515965]">{order.trip_status.replace(/_/g, " ")}</span>
          </div>
          <p className="mt-2 truncate text-[10px] text-[#515965]"><span className="font-semibold">From:</span> {order.pickup_location}</p>
          <p className="mt-1 truncate text-[10px] text-[#737B86]"><span className="font-semibold">To:</span> {order.destination}</p>
          <div className="mt-3 flex items-center justify-between text-[9px] text-[#9299A3]">
            <span>{formatDate(order.created_at)} · {order.distance_miles?.toFixed(2)} road mi{order.billable_miles != null ? ` · ${order.billable_miles} billable` : ""}</span>
            <span className="font-extrabold text-[#111315]">{formatKsh(order.delivery_fee_ksh || 0)}</span>
          </div>
        </div>
        <ChevronRight size={15} className="mt-1 shrink-0 text-[#9299A3]" />
      </div>
    </Link>
  );
}

function PageShell({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-[100svh] bg-[#F8F9FB]">
      <header className="px-4 pb-4 pt-5 sm:px-7 sm:pt-7 lg:px-9">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A06C11]">{eyebrow}</p>
        <h1 className="mt-1 text-[23px] font-extrabold leading-tight tracking-[-0.04em] text-[#111315] sm:text-[26px]">{title}</h1>
        <p className="mt-1 text-xs text-[#8E95A2]">{subtitle}</p>
      </header>
      <div className="px-3 pb-6 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}

function InfoCard({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <article className="rounded-[19px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
      <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#FFF3D9] text-[#A06C11]">{icon}</span>
      <h3 className="mt-3 text-xs font-extrabold text-[#111315]">{title}</h3>
      <p className="mt-1 text-[10px] leading-4 text-[#737B86]">{detail}</p>
    </article>
  );
}

function SummaryRoute({ label, address, marker }: { label: string; address: string; marker: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF3D9] text-[9px] font-extrabold text-[#8A5E12]">{marker}</span>
      <div className="min-w-0">
        <p className="text-[9px] font-semibold text-[#9299A3]">{label}</p>
        <p className="mt-0.5 text-[10px] font-semibold leading-4 text-[#414852]">{address}</p>
      </div>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><p className="text-[9px] text-[#9299A3]">{label}</p><p className="mt-0.5 break-words text-[10px] font-semibold text-[#414852]">{value}</p></div>;
}

function TimelineItem({ label, detail, active, done, current, last }: { label: string; detail?: string; active?: boolean; done?: boolean; current?: boolean; last?: boolean }) {
  return (
    <div className="flex gap-3">
      <div className="flex w-4 shrink-0 flex-col items-center">
        <span className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded-full ${done ? "bg-[#16A34A] text-white" : current ? "bg-[#F5A623]" : "border border-[#D1D5DB] bg-white"} ${!active ? "opacity-50" : ""}`}>
          {done && <Check size={10} strokeWidth={3} />}
        </span>
        {!last && <span className={`my-1 min-h-6 w-px flex-1 ${done ? "bg-[#16A34A]/40" : "bg-[#E5E7EB]"}`} />}
      </div>
      <div className="pb-3">
        <p className={`text-[10px] font-semibold ${done || current ? "text-[#111315]" : "text-[#9299A3]"}`}>{label}</p>
        {detail && <p className="mt-0.5 text-[9px] text-[#9299A3]">{detail}</p>}
      </div>
    </div>
  );
}

function EmptyState({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return <div className="rounded-[20px] border border-[#ECEEF2] bg-white px-5 py-8 text-center shadow-[0_5px_18px_rgba(17,19,21,0.04)]"><Package className="mx-auto text-[#A06C11]" size={20} /><p className="mt-3 text-xs font-bold text-[#414852]">{title}</p><p className="mt-1 text-[10px] text-[#9299A3]">{detail}</p>{action}</div>;
}

function LoadingCard() {
  return <div className="h-28 animate-pulse rounded-[20px] border border-[#ECEEF2] bg-white" />;
}

function ErrorNotice({ message }: { message: string }) {
  return <div role="alert" className="flex items-start gap-2 rounded-[16px] border border-red-100 bg-red-50 p-3 text-[10px] text-red-700"><AlertCircle size={14} className="mt-0.5 shrink-0" /><span>{message}</span></div>;
}

function formatKsh(amount: number) {
  return `KSh ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(amount)}`;
}

function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hr ${minutes % 60} min`;
}

function categoryLabel(value: string) {
  return PARCEL_CATEGORIES.find((category) => category.value === value)?.label || value;
}

function normalisePhone(value: string) {
  return value.replace(/[\s()-]/g, "");
}

function createRequestKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SecondaryTabsScreen } from "@/screens/SecondaryTabsScreen";
import { driverApi } from "@/api/driver";
import type { Trip } from "@/types";

vi.mock("@/components/CityMapCanvas", () => ({ CityMapCanvas: () => null }));
vi.mock("@/api/driver", () => ({
  driverApi: {
    dashboard: vi.fn(),
    tripHistory: vi.fn(),
    availableTrips: vi.fn(),
    acceptTrip: vi.fn(),
    acceptCustomerOffer: vi.fn(),
    submitOffer: vi.fn(),
    negotiations: vi.fn(),
    respondNegotiation: vi.fn(),
    updateTripStatus: vi.fn(),
    setAvailability: vi.fn(),
  },
}));

afterEach(cleanup);

describe("driver cargo reveal trigger", () => {
  let queryClient: QueryClient;
  const trip = {
    id: 402,
    driver_id: 9,
    customer_id: 2,
    order_reference: "ORD-402",
    order_type: "parcel",
    vehicle_type: "van",
    pickup_location: "Lang'ata",
    destination: "Westlands",
    pickup_latitude: null,
    pickup_longitude: null,
    destination_latitude: null,
    destination_longitude: null,
    trip_status: "driver_assigned",
    fare_amount_cents: 0,
    route_distance_meters: 12400,
    distance_miles: null,
    billable_miles: null,
    rate_per_mile_ksh: null,
    delivery_fee_ksh: 1200,
    original_delivery_fee_ksh: 1200,
    agreed_delivery_fee_ksh: 1200,
    negotiation_status: "accepted",
    confirmed_at: "2027-01-01T10:00:00Z",
    parcel_photo_url: null,
    route_duration_seconds: 1680,
    route_polyline: null,
    parcel_category: "small_package",
    parcel_weight_kg: 4,
    parcel_description: "Books",
    is_fragile: false,
    sender_name: "Elena Moretti",
    sender_phone: null,
    recipient_name: null,
    recipient_phone: null,
    pickup_instructions: null,
    delivery_instructions: null,
    started_at: null,
    completed_at: null,
    created_at: "2027-01-01T09:00:00Z",
  } as Trip;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
    });
    vi.mocked(driverApi.dashboard).mockResolvedValue({
      driver: { availability_status: "online", verification_status: "approved", vehicle_category: "van" },
    } as never);
    vi.mocked(driverApi.tripHistory).mockResolvedValue({ items: [] } as never);
    vi.mocked(driverApi.availableTrips).mockResolvedValue({ items: [] } as never);
    vi.mocked(driverApi.negotiations).mockResolvedValue([] as never);
  });

  afterEach(() => {
    queryClient.clear();
    vi.resetAllMocks();
  });

  const renderDrivePage = () => render(
    <QueryClientProvider client={queryClient}>
      <SecondaryTabsScreen initialTab="drive" onLogout={vi.fn()} />
    </QueryClientProvider>,
  );

  it("opens automatically after customer-confirmed assignment", async () => {
    vi.mocked(driverApi.tripHistory).mockResolvedValue({ items: [trip] } as never);

    renderDrivePage();

    expect(await screen.findByRole("heading", { name: "Deliver Parcel View" })).toBeTruthy();
    expect(await screen.findByText("Live Packaging")).toBeTruthy();
    expect(screen.getByText(/Elena Moretti/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Start Trip Now" })).toBeTruthy();
  });

  it("does not replay for a trip already in progress", async () => {
    vi.mocked(driverApi.tripHistory).mockResolvedValue({
      items: [{ ...trip, trip_status: "in_transit" }],
    } as never);

    renderDrivePage();

    expect(await screen.findByText("Assignment")).toBeTruthy();
    expect(screen.queryByText("Delivery accepted")).toBeNull();
  });

  it("does not reveal cargo before the customer confirms assignment", async () => {
    const availableTrip = { ...trip, trip_status: "requested", driver_id: null };
    vi.mocked(driverApi.availableTrips).mockResolvedValue({ items: [availableTrip] } as never);
    vi.mocked(driverApi.acceptCustomerOffer).mockResolvedValue({ negotiation_id: 90, offer_id: 91 } as never);

    renderDrivePage();
    fireEvent.click(await screen.findByRole("button", { name: /Accept customer price/ }));

    await waitFor(() => expect(driverApi.acceptCustomerOffer).toHaveBeenCalledWith(availableTrip.id));
    expect(screen.queryByText("Delivery accepted")).toBeNull();
  });

  it("lets unapproved drivers view requests without exposing contact details or enabling offers", async () => {
    const availableTrip = {
      ...trip,
      trip_status: "requested",
      driver_id: null,
      recipient_phone: "0723456789",
      sender_phone: "0712345678",
    };
    vi.mocked(driverApi.dashboard).mockResolvedValue({
      driver: { availability_status: "offline", verification_status: "pending_verification", vehicle_category: "van" },
    } as never);
    vi.mocked(driverApi.availableTrips).mockResolvedValue({ items: [availableTrip] } as never);

    renderDrivePage();

    expect(await screen.findByText("Lang'ata")).toBeTruthy();
    expect(screen.queryByText(/0723456789|0712345678/)).toBeNull();
    const makeOffer = await screen.findByRole("button", { name: "Make offer" });
    expect((makeOffer as HTMLButtonElement).disabled).toBe(true);
  });
});

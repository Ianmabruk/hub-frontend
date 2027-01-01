// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Driver } from "@/types";
import { driverApi } from "@/api/driver";
import { uploadsApi } from "@/api/uploads";
import { DriverVerificationScreen } from "@/screens/DriverVerificationScreen";

vi.mock("@/api/driver", () => ({
  driverApi: {
    profile: vi.fn(),
    verification: vi.fn(),
    submitRegistration: vi.fn(),
  },
}));

vi.mock("@/api/uploads", () => ({
  uploadsApi: {
    driverDocument: vi.fn(),
  },
}));

vi.mock("@/state/authStore", () => ({
  useAuthStore: (selector: (state: { setDriver: () => void }) => unknown) =>
    selector({ setDriver: vi.fn() }),
}));

afterEach(cleanup);

describe("DriverVerificationScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires required documents and consent before submitting the application", async () => {
    let verificationStatus: Driver["verification_status"] = "incomplete";
    const driver: Driver = {
      id: 12,
      user_id: 18,
      full_name: "Jamie Driver",
      phone_number: "+254700000000",
      age: 28,
      vehicle_plate: "KAA 123A",
      profile_image: null,
      verification_status: "incomplete",
      availability_status: "offline",
      rating: null,
      total_trips: 0,
      total_earnings_cents: 0,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
      documents_submitted: {},
    };

    vi.mocked(driverApi.profile).mockResolvedValue({ user: {}, driver });
    vi.mocked(driverApi.verification).mockImplementation(async () => ({
      verification_status: verificationStatus,
      submitted: verificationStatus === "pending_verification",
      can_accept_orders: false,
    }));
    vi.mocked(uploadsApi.driverDocument).mockImplementation(async (kind) => ({ kind }));
    vi.mocked(driverApi.submitRegistration).mockImplementation(async () => {
      verificationStatus = "pending_verification";
      return { driver: { ...driver, verification_status: verificationStatus } };
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <DriverVerificationScreen />
      </QueryClientProvider>,
    );

    const submitButton = await screen.findByRole("button", { name: /submit for verification/i });
    expect((submitButton as HTMLButtonElement).disabled).toBe(true);

    for (const kind of ["passport_photo", "licence_front", "vehicle_photo"] as const) {
      const label = kind.replace(/_/g, " ").replace("licence front", "driving licence — front");
      const input = screen.getByLabelText(`Upload ${label}`);
      fireEvent.change(input, {
        target: { files: [new File(["image"], `${kind}.jpg`, { type: "image/jpeg" })] },
      });
      await waitFor(() => expect(uploadsApi.driverDocument).toHaveBeenCalledTimes(
        ["passport_photo", "licence_front", "vehicle_photo"].indexOf(kind) + 1,
      ));
    }

    expect((submitButton as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("checkbox"));
    expect((submitButton as HTMLButtonElement).disabled).toBe(false);
    fireEvent.change(screen.getByLabelText("Vehicle category"), {
      target: { value: "motorbike" },
    });
    fireEvent.click(submitButton);

    expect(await screen.findByText("Your application is under review")).toBeTruthy();
    expect(driverApi.submitRegistration).toHaveBeenCalledOnce();
  });
});

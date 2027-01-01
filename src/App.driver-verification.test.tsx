// @vitest-environment jsdom
import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    hydrated: true,
    accessToken: "valid-token",
    user: { role: "driver" },
    driver: { verification_status: "incomplete" },
    logout: vi.fn(),
  }),
}));

vi.mock("@/components/DriverLayout", () => ({
  DriverLayout: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock("@/screens/DriverVerificationScreen", () => ({
  DriverVerificationScreen: () => <p>Verification screen rendered</p>,
}));

vi.mock("@/screens/SecondaryTabsScreen", () => ({
  SecondaryTabsScreen: () => <p>Driver dashboard rendered</p>,
}));

afterEach(cleanup);

describe("driver verification route", () => {
  it("renders for an unapproved driver instead of redirecting back to itself", async () => {
    render(
      <MemoryRouter initialEntries={["/driver/verification"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Verification screen rendered")).toBeTruthy();
  });

  it("keeps the driver dashboard available before verification approval", async () => {
    render(
      <MemoryRouter initialEntries={["/drive"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Driver dashboard rendered")).toBeTruthy();
  });
});

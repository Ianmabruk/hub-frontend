// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CargoLoadReveal from "@/components/CargoLoadReveal";

afterEach(cleanup);

describe("CargoLoadReveal", () => {
  it.each([
    ["truck", "Truck cargo loading illustration"],
    ["van", "Van cargo loading illustration"],
    ["motorbike", "Motorbike cargo loading illustration"],
  ] as const)("renders the %s SVG and remaining cargo space", (vehicleType, illustrationLabel) => {
    const { container } = render(
      <CargoLoadReveal
        vehicleType={vehicleType}
        items={[{ id: 1, name: "Parcel", qty: 1, weightKg: 1, dimensions: "Small" }]}
      />,
    );

    expect(screen.getByRole("img", { name: illustrationLabel })).toBeTruthy();
    expect(container.querySelector('[stroke-dasharray="6 4"]')).toBeTruthy();
    expect(screen.getByText(/\d+% free/)).toBeTruthy();
  });

  it("provides trip details and calls the supplied actions", () => {
    const onClose = vi.fn();
    const onStartTrip = vi.fn();
    render(
      <CargoLoadReveal
        orderId="ORD-402"
        customerName="Elena Moretti"
        pickupLabel="Lang'ata"
        dropoffLabel="Westlands"
        onClose={onClose}
        onStartTrip={onStartTrip}
      />,
    );

    expect(screen.getByText("Deal Confirmed · Order #ORD-402")).toBeTruthy();
    expect(screen.getByText("Lang'ata")).toBeTruthy();
    expect(screen.getByText("Westlands")).toBeTruthy();
    expect(screen.getByText("Elena Moretti")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back to Dashboard" }));
    fireEvent.click(screen.getByRole("button", { name: /Start Trip Now/ }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onStartTrip).toHaveBeenCalledOnce();
  });
});

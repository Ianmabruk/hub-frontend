// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DeliveryFleetAnimation, { VEHICLE_IMAGES } from "@/components/DeliveryFleetAnimation";

const motionPreference = vi.hoisted(() => ({ reduced: false }));
vi.mock("framer-motion", () => ({ useReducedMotion: () => motionPreference.reduced }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  motionPreference.reduced = false;
});

describe("DeliveryFleetAnimation", () => {
  it("stays in standby until the delivery is accepted", () => {
    render(<DeliveryFleetAnimation userRole="customer" isAccepted={false} />);

    expect(screen.getByText("Standby")).toBeTruthy();
    expect(screen.getByText("Waiting for an eligible driver to accept this delivery.")).toBeTruthy();
    expect(screen.getByAltText(VEHICLE_IMAGES.vanSolid.alt)).toBeTruthy();
  });

  it("reveals a van after acceptance and completes the cycle only once", async () => {
    vi.useFakeTimers();
    const onAnimationComplete = vi.fn();
    render(
      <DeliveryFleetAnimation
        userRole="driver"
        isAccepted
        showReplayButton
        onAnimationComplete={onAnimationComplete}
      />,
    );

    expect(screen.getByText("Live Packaging")).toBeTruthy();
    expect(screen.getByAltText(VEHICLE_IMAGES.vanXray.alt).getAttribute("style")).toContain("opacity: 0");

    await act(async () => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByAltText(VEHICLE_IMAGES.vanXray.alt).getAttribute("style")).toContain("opacity: 1");

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(onAnimationComplete).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Replay animation" }));
    await act(async () => {
      vi.advanceTimersByTime(1800);
    });
    expect(onAnimationComplete).toHaveBeenCalledOnce();
  });

  it("clamps controlled van progress and completes when it reaches 100 percent", () => {
    const onAnimationComplete = vi.fn();
    render(
      <DeliveryFleetAnimation
        userRole="customer"
        isAccepted
        packagingProgress={150}
        onAnimationComplete={onAnimationComplete}
      />,
    );

    expect(screen.getByAltText(VEHICLE_IMAGES.vanXray.alt).getAttribute("style")).toContain("opacity: 1");
    expect(onAnimationComplete).toHaveBeenCalledOnce();
  });

  it("cancels pending animation timers when acceptance is withdrawn", async () => {
    vi.useFakeTimers();
    const onAnimationComplete = vi.fn();
    const { rerender } = render(
      <DeliveryFleetAnimation userRole="customer" isAccepted onAnimationComplete={onAnimationComplete} />,
    );

    rerender(
      <DeliveryFleetAnimation userRole="customer" isAccepted={false} onAnimationComplete={onAnimationComplete} />,
    );
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText("Standby")).toBeTruthy();
    expect(onAnimationComplete).not.toHaveBeenCalled();
  });

  it("shows a stable text fallback when a local vehicle photo fails to load", () => {
    render(<DeliveryFleetAnimation vehicleType="truck" userRole="driver" isAccepted={false} />);
    fireEvent.error(screen.getByAltText(VEHICLE_IMAGES.truck.alt));

    expect(screen.getByRole("status").textContent).toContain("photo is unavailable");
  });

  it("uses instant vehicle motion and completes immediately for reduced-motion users", () => {
    motionPreference.reduced = true;
    const onAnimationComplete = vi.fn();
    render(
      <DeliveryFleetAnimation
        vehicleType="truck"
        userRole="customer"
        isAccepted
        onAnimationComplete={onAnimationComplete}
      />,
    );

    expect(screen.getByAltText(VEHICLE_IMAGES.truck.alt).parentElement?.getAttribute("style")).toContain("transition: none");
    expect(onAnimationComplete).toHaveBeenCalledOnce();
  });
});

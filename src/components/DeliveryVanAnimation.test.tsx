// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DeliveryVanAnimation } from "@/components/DeliveryVanAnimation";

afterEach(cleanup);

describe("DeliveryVanAnimation", () => {
  it("uses the supplied van and keeps landing animation copy neutral", () => {
    const { container } = render(<DeliveryVanAnimation />);

    expect(container.querySelector("img")?.getAttribute("src")).toContain("delivery-van");
    expect(screen.queryByText("Order received")).toBeNull();
  });

  it("shows the requested order confirmation only when given success copy", () => {
    render(<DeliveryVanAnimation confirmationText="Order received" />);

    expect(screen.getByRole("status").textContent).toBe("Order received");
  });
});

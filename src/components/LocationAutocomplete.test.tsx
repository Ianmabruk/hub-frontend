// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PlaceSuggestion, ResolvedParcelLocation, SelectedParcelLocation } from "@/api/customer";

const { autocomplete, details } = vi.hoisted(() => ({
  autocomplete: vi.fn(),
  details: vi.fn(),
}));

vi.mock("@/api/customer", () => ({
  customerApi: {
    placesAutocomplete: autocomplete,
    placeDetails: details,
  },
}));

import { LocationAutocomplete } from "@/components/LocationAutocomplete";

function ControlledAutocomplete({
  onChange,
  initialValue = { address: "", displayName: "", placeId: null, latitude: null, longitude: null },
}: {
  onChange: (location: SelectedParcelLocation) => void;
  initialValue?: SelectedParcelLocation;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <LocationAutocomplete
      label="Pickup location"
      placeholder="Enter pickup location (e.g. Nairobi, Lang'ata)"
      value={value}
      onChange={(location) => {
        setValue(location);
        onChange(location);
      }}
      onUseCurrent={vi.fn()}
    />
  );
}

afterEach(() => {
  cleanup();
  autocomplete.mockReset();
  details.mockReset();
});

function suggestion(text: string, placeId: string): PlaceSuggestion {
  return { text, place_id: placeId };
}

function resolvedPlace(address: string, placeId: string): ResolvedParcelLocation {
  return {
    address,
    display_name: address,
    place_id: placeId,
    latitude: -1.36,
    longitude: 36.74,
  };
}

describe("LocationAutocomplete", () => {
  it.each(["Nairobi", "Lang'ata", "Utawala", "Westlands", "Kilimani, Nairobi", "Nairobi CBD"])(
    "queries the Flask Places endpoint with the readable location %s",
    async (query) => {
      autocomplete.mockResolvedValue({
        suggestions: [suggestion(`${query}, Kenya`, `place-${query}`)],
      });
      render(<ControlledAutocomplete onChange={vi.fn()} />);
      fireEvent.change(screen.getByRole("combobox"), { target: { value: query } });

      expect(await screen.findByRole("option", { name: `${query}, Kenya` })).toBeTruthy();
      expect(autocomplete).toHaveBeenCalledWith(query);
    }
  );

  it("shows Flask suggestions and resolves the selected place through Flask", async () => {
    autocomplete.mockResolvedValue({
      suggestions: [suggestion("Lang'ata, Nairobi, Kenya", "langata-id")],
    });
    details.mockResolvedValue(resolvedPlace("Lang'ata, Nairobi, Kenya", "langata-id"));
    const onChange = vi.fn();

    render(<ControlledAutocomplete onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Pickup location" });
    fireEvent.change(input, { target: { value: "Lang'ata" } });
    fireEvent.click(await screen.findByRole("option", { name: "Lang'ata, Nairobi, Kenya" }));

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith({
        address: "Lang'ata, Nairobi, Kenya",
        displayName: "Lang'ata, Nairobi, Kenya",
        placeId: "langata-id",
        latitude: -1.36,
        longitude: 36.74,
      });
    });
    expect(details).toHaveBeenCalledWith("langata-id");
    expect(screen.queryByText(/-1\.36/)).toBeNull();
  });

  it("shows a clear no-results message and allows changing the query", async () => {
    autocomplete.mockResolvedValue({ suggestions: [] });
    const onChange = vi.fn();

    render(<ControlledAutocomplete
      onChange={onChange}
      initialValue={{ address: "Nairobi", displayName: "", placeId: null, latitude: null, longitude: null }}
    />);

    expect(await screen.findByText(/No matching places/)).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Nakuru" } });
    expect(onChange).toHaveBeenCalledWith({
      address: "Nakuru",
      displayName: "",
      placeId: null,
      latitude: null,
      longitude: null,
    });
    await screen.findByText(/No matching places/);
    fireEvent.click(screen.getByRole("button", { name: "Clear pickup location" }));
    expect(onChange).toHaveBeenLastCalledWith({
      address: "",
      displayName: "",
      placeId: null,
      latitude: null,
      longitude: null,
    });
  });

  it("supports selecting a suggestion with the keyboard", async () => {
    autocomplete.mockResolvedValue({
      suggestions: [suggestion("Westlands, Nairobi, Kenya", "westlands-id")],
    });
    details.mockResolvedValue(resolvedPlace("Westlands, Nairobi, Kenya", "westlands-id"));
    const onChange = vi.fn();
    render(<ControlledAutocomplete onChange={onChange} />);
    const input = screen.getByRole("combobox");

    fireEvent.change(input, { target: { value: "Westlands" } });
    await screen.findByRole("option", { name: "Westlands, Nairobi, Kenya" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith({
      address: "Westlands, Nairobi, Kenya",
      displayName: "Westlands, Nairobi, Kenya",
      placeId: "westlands-id",
      latitude: -1.36,
      longitude: 36.74,
    }));
  });

  it("surfaces Places failures instead of silently accepting typed text", async () => {
    autocomplete.mockRejectedValue(new Error("provider failure"));

    render(<ControlledAutocomplete
      initialValue={{ address: "Utawala", displayName: "", placeId: null, latitude: null, longitude: null }}
      onChange={vi.fn()}
    />);

    expect(await screen.findByText(/Google Places couldn’t search locations/)).toBeTruthy();
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("does not accept an unconfirmed suggestion when place details fail", async () => {
    autocomplete.mockResolvedValue({
      suggestions: [suggestion("Utawala, Nairobi, Kenya", "utawala-id")],
    });
    details.mockRejectedValue(new Error("provider failure"));
    const onChange = vi.fn();
    render(<ControlledAutocomplete onChange={onChange} />);

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Utawala" } });
    fireEvent.click(await screen.findByRole("option", { name: "Utawala, Nairobi, Kenya" }));

    expect(await screen.findByText(/This location couldn’t be confirmed/)).toBeTruthy();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ placeId: "utawala-id" }));
  });
});

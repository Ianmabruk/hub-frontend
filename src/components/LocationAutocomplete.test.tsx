// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SelectedParcelLocation } from "@/api/customer";

const { fetchSuggestions } = vi.hoisted(() => ({
  fetchSuggestions: vi.fn(),
}));

vi.mock("@/lib/googleMaps", () => ({
  loadGoogleMaps: vi.fn(async () => ({
    places: {
      AutocompleteSessionToken: class {},
      AutocompleteSuggestion: {
        fetchAutocompleteSuggestions: fetchSuggestions,
      },
    },
  })),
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
      apiKey="restricted-browser-key"
      onUseCurrent={vi.fn()}
    />
  );
}

afterEach(() => {
  cleanup();
  fetchSuggestions.mockReset();
});

function prediction(displayText: string, placeId: string, coordinates: [number, number]) {
  return {
    placePrediction: {
      placeId,
      text: { toString: () => displayText },
      toPlace: () => ({
        id: placeId,
        formattedAddress: displayText,
        displayName: displayText,
        location: {
          lat: () => coordinates[0],
          lng: () => coordinates[1],
        },
        fetchFields: vi.fn().mockResolvedValue(undefined),
      }),
    },
  };
}

describe("LocationAutocomplete", () => {
  it.each(["Nairobi", "Lang'ata", "Utawala", "Westlands"])(
    "queries Google Places with the readable location %s",
    async (query) => {
      fetchSuggestions.mockResolvedValue({
        suggestions: [prediction(`${query}, Kenya`, `place-${query}`, [-1.28, 36.82])],
      });
      render(<ControlledAutocomplete onChange={vi.fn()} />);
      fireEvent.change(screen.getByRole("combobox"), { target: { value: query } });

      expect(await screen.findByRole("option", { name: `${query}, Kenya` })).toBeTruthy();
      expect(fetchSuggestions).toHaveBeenCalledWith(expect.objectContaining({ input: query }));
    }
  );

  it("shows readable Google predictions and resolves a selected place", async () => {
    fetchSuggestions.mockResolvedValue({
      suggestions: [prediction("Lang'ata, Nairobi, Kenya", "langata-id", [-1.36, 36.74])],
    });
    const onChange = vi.fn();

    render(<ControlledAutocomplete onChange={onChange} />);

    const input = screen.getByRole("combobox", { name: "Pickup location" });
    fireEvent.change(input, { target: { value: "Lang'ata" } });
    const option = await screen.findByRole("option", { name: "Lang'ata, Nairobi, Kenya" });
    fireEvent.click(option);

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith({
        address: "Lang'ata, Nairobi, Kenya",
        displayName: "Lang'ata, Nairobi, Kenya",
        placeId: "langata-id",
        latitude: -1.36,
        longitude: 36.74,
      });
    });
    expect(fetchSuggestions).toHaveBeenCalledWith(expect.objectContaining({
      input: "Lang'ata",
      language: "en",
      region: "KE",
    }));
    expect(screen.queryByText(/-1\.36/)).toBeNull();
  });

  it("shows a clear no-results message and allows changing the query", async () => {
    fetchSuggestions.mockResolvedValue({ suggestions: [] });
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
    fetchSuggestions.mockResolvedValue({
      suggestions: [prediction("Westlands, Nairobi, Kenya", "westlands-id", [-1.27, 36.81])],
    });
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
      latitude: -1.27,
      longitude: 36.81,
    }));
  });

  it("surfaces Places failures instead of silently accepting typed text", async () => {
    fetchSuggestions.mockRejectedValue(new Error("provider failure"));

    render(<ControlledAutocomplete
      initialValue={{ address: "Utawala", displayName: "", placeId: null, latitude: null, longitude: null }}
      onChange={vi.fn()}
    />);

    expect(await screen.findByText(/Google Places couldn’t search locations/)).toBeTruthy();
    expect(screen.queryByRole("option")).toBeNull();
  });
});

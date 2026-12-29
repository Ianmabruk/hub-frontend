import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { LoaderCircle, MapPin, X } from "lucide-react";
import type { SelectedParcelLocation } from "@/api/customer";
import { loadGoogleMaps } from "@/lib/googleMaps";

interface LocationAutocompleteProps {
  label: string;
  placeholder: string;
  value: SelectedParcelLocation;
  onChange: (location: SelectedParcelLocation) => void;
  apiKey: string;
  onUseCurrent: () => void;
}

export function LocationAutocomplete({
  label,
  placeholder,
  value,
  onChange,
  apiKey,
  onUseCurrent,
}: LocationAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionToken = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const requestVersion = useRef(0);
  const listId = useId();
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [hasNoResults, setHasNoResults] = useState(false);
  const isConfirmed = !!value.placeId && value.latitude != null && value.longitude != null;

  useEffect(() => {
    const query = value.address.trim();
    const version = ++requestVersion.current;
    setSuggestions([]);
    setActiveIndex(-1);
    setHasNoResults(false);
    setMessage(null);

    if (isConfirmed) {
      setIsLoading(false);
      return;
    }
    if (query.length < 3) {
      setIsLoading(false);
      return;
    }
    if (!apiKey) {
      setIsLoading(false);
      setMessage("Location search is unavailable. Please contact support.");
      return;
    }

    setIsLoading(true);
    const timeout = window.setTimeout(() => {
      void loadGoogleMaps(apiKey).then(async (maps) => {
        const autocomplete = maps.places?.AutocompleteSuggestion;
        if (!autocomplete) throw new Error("Places library unavailable.");

        sessionToken.current ??= new maps.places.AutocompleteSessionToken();
        const result = await autocomplete.fetchAutocompleteSuggestions({
          input: query,
          locationBias: { north: 5, south: -5, east: 42, west: 33 },
          language: "en",
          region: "KE",
          sessionToken: sessionToken.current,
        });
        if (requestVersion.current !== version) return;

        const places = result.suggestions.filter((suggestion) => !!suggestion.placePrediction);
        setSuggestions(places);
        setHasNoResults(places.length === 0);
        setIsLoading(false);
      }).catch(() => {
        if (requestVersion.current !== version) return;
        setSuggestions([]);
        setIsLoading(false);
        setMessage("Google Places couldn’t search locations. Check your connection and try again.");
      });
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      if (requestVersion.current === version) requestVersion.current += 1;
    };
  }, [apiKey, isConfirmed, value.address]);

  const selectSuggestion = async (suggestion: google.maps.places.AutocompleteSuggestion) => {
    const prediction = suggestion.placePrediction;
    if (!prediction || !apiKey) return;
    const version = ++requestVersion.current;
    setSuggestions([]);
    setHasNoResults(false);
    setIsSelecting(true);
    setMessage(null);

    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["id", "displayName", "formattedAddress", "location"] });
      if (requestVersion.current !== version) return;
      if (!place.id || !place.location) {
        throw new Error("Google Places returned an incomplete location.");
      }
      onChange({
        address: place.formattedAddress || prediction.text.toString(),
        displayName: place.displayName || prediction.text.toString(),
        placeId: place.id,
        latitude: place.location.lat(),
        longitude: place.location.lng(),
      });
      sessionToken.current = null;
    } catch {
      if (requestVersion.current === version) {
        setMessage("This location couldn’t be confirmed. Please choose another suggestion.");
      }
    } finally {
      if (requestVersion.current === version) setIsSelecting(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      const suggestion = suggestions[activeIndex];
      if (suggestion) void selectSuggestion(suggestion);
    } else if (event.key === "Escape") {
      setSuggestions([]);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <input
        ref={inputRef}
        value={value.displayName || value.address}
        onChange={(event) => onChange({
          address: event.target.value,
          displayName: "",
          placeId: null,
          latitude: null,
          longitude: null,
        })}
        onKeyDown={handleKeyDown}
        className="input-field min-w-0 pr-20"
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-controls={listId}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        aria-busy={isLoading || isSelecting}
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        {(isLoading || isSelecting) && (
          <LoaderCircle size={15} aria-label={isSelecting ? "Confirming location" : "Searching locations"} className="animate-spin text-[#A06C11]" />
        )}
        {value.address && !isLoading && !isSelecting && (
          <button
            type="button"
            onClick={() => {
              onChange({ address: "", displayName: "", placeId: null, latitude: null, longitude: null });
              inputRef.current?.focus();
            }}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#737B86] hover:bg-[#F3F4F6]"
            aria-label={`Clear ${label.toLowerCase()}`}
          >
            <X size={14} />
          </button>
        )}
        <button
          type="button"
          onClick={onUseCurrent}
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#68707C] transition hover:bg-[#F3F4F6]"
          aria-label={`Use current location for ${label.toLowerCase()}`}
          title="Use current location"
        >
          <MapPin size={15} />
        </button>
      </div>
      {suggestions.length > 0 && (
        <ul id={listId} role="listbox" aria-label={`${label} suggestions`} className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 overflow-hidden rounded-xl border border-[#ECEEF2] bg-white shadow-[0_12px_30px_rgba(17,19,21,0.16)]">
          {suggestions.map((suggestion, index) => {
            const prediction = suggestion.placePrediction;
            if (!prediction) return null;
            return (
              <li key={`${prediction.placeId}-${index}`}>
                <button
                  id={`${listId}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === index}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => void selectSuggestion(suggestion)}
                  className={`flex min-h-11 w-full items-center gap-2 border-b border-[#F0F1F4] px-3 py-2 text-left text-[10px] text-[#414852] last:border-0 ${activeIndex === index ? "bg-[#FFF8E9]" : "hover:bg-[#FFF8E9]"}`}
                >
                  <MapPin size={13} className="shrink-0 text-[#A06C11]" />
                  <span className="line-clamp-2">{prediction.text.toString()}</span>
                </button>
              </li>
            );
          })}
          <li aria-hidden="true" className="px-3 py-1.5 text-right text-[8px] font-medium text-[#9299A3]">Powered by Google</li>
        </ul>
      )}
      <p role={message || hasNoResults ? "status" : undefined} className={`mt-1.5 text-[9px] ${isConfirmed ? "font-semibold text-[#16803C]" : message ? "text-red-700" : "text-[#9299A3]"}`}>
        {isConfirmed
          ? `Location selected · ${value.address}`
          : message || (hasNoResults
            ? "No matching places. Try a fuller address or nearby landmark."
            : isLoading
              ? "Searching Google Places…"
              : "Type a place name and choose a Google suggestion.")}
      </p>
    </div>
  );
}

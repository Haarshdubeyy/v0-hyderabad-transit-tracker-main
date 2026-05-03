"use client";

import { useState, useEffect, useRef, useCallback } from "react";

type GeoResult = {
  id: string;
  name: string;
  fullName: string;
  lat: number;
  lng: number;
};

type RouteStep = {
  instruction: string;
  distance: string;
  duration: string;
};

type RouteResult = {
  distanceKm: number;
  durationMinutes: number;
  steps: RouteStep[];
  coordinates: [number, number][];
};

type RoutePlannerProps = {
  onRouteFound: (route: RouteResult | null) => void;
};

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function RoutePlanner({ onRouteFound }: RoutePlannerProps) {
  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [fromSelected, setFromSelected] = useState<GeoResult | null>(null);
  const [toSelected, setToSelected] = useState<GeoResult | null>(null);

  const [fromSuggestions, setFromSuggestions] = useState<GeoResult[]>([]);
  const [toSuggestions, setToSuggestions] = useState<GeoResult[]>([]);
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  const [isRouting, setIsRouting] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const debouncedFrom = useDebounce(fromQuery, 350);
  const debouncedTo = useDebounce(toQuery, 350);

  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (fromRef.current && !fromRef.current.contains(e.target as Node)) setFromOpen(false);
      if (toRef.current && !toRef.current.contains(e.target as Node)) setToOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Fetch autocomplete suggestions for "from"
  useEffect(() => {
    if (!fromSelected && debouncedFrom.trim().length >= 2) {
      fetch(`/api/route-plan?action=autocomplete&q=${encodeURIComponent(debouncedFrom)}`)
        .then((r) => r.json())
        .then((d) => {
          setFromSuggestions(d.results ?? []);
          setFromOpen(true);
        })
        .catch(() => setFromSuggestions([]));
    } else {
      setFromSuggestions([]);
      setFromOpen(false);
    }
  }, [debouncedFrom, fromSelected]);

  // Fetch autocomplete suggestions for "to"
  useEffect(() => {
    if (!toSelected && debouncedTo.trim().length >= 2) {
      fetch(`/api/route-plan?action=autocomplete&q=${encodeURIComponent(debouncedTo)}`)
        .then((r) => r.json())
        .then((d) => {
          setToSuggestions(d.results ?? []);
          setToOpen(true);
        })
        .catch(() => setToSuggestions([]));
    } else {
      setToSuggestions([]);
      setToOpen(false);
    }
  }, [debouncedTo, toSelected]);

  const handleFindRoute = useCallback(async () => {
    if (!fromSelected || !toSelected) return;
    setIsRouting(true);
    setRouteError(null);
    onRouteFound(null);

    try {
      const params = new URLSearchParams({
        action: "route",
        fromLat: String(fromSelected.lat),
        fromLng: String(fromSelected.lng),
        toLat: String(toSelected.lat),
        toLng: String(toSelected.lng),
      });
      const res = await fetch(`/api/route-plan?${params}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error ?? "Route calculation failed");
      }

      onRouteFound(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setRouteError(msg);
    } finally {
      setIsRouting(false);
    }
  }, [fromSelected, toSelected, onRouteFound]);

  const handleSwap = () => {
    const tempQuery = fromQuery;
    const tempSelected = fromSelected;
    setFromQuery(toQuery);
    setFromSelected(toSelected);
    setToQuery(tempQuery);
    setToSelected(tempSelected);
    onRouteFound(null);
  };

  const handleClear = () => {
    setFromQuery("");
    setToQuery("");
    setFromSelected(null);
    setToSelected(null);
    setRouteError(null);
    onRouteFound(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* FROM input */}
      <div className="flex flex-col gap-1.5" ref={fromRef}>
        <label className="text-xs font-bold text-foreground uppercase tracking-wider">
          From
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-green-500" style={{ boxShadow: "0 0 8px #22c55e" }} />
          <input
            type="text"
            placeholder="Enter starting point..."
            value={fromQuery}
            onChange={(e) => {
              setFromQuery(e.target.value);
              setFromSelected(null);
            }}
            onFocus={() => fromSuggestions.length > 0 && setFromOpen(true)}
            className={`w-full bg-muted text-foreground text-sm pl-9 pr-10 py-3 rounded-xl border-2 transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-0 ${
              fromSelected ? "border-green-500/50 focus:border-green-500" : "border-transparent focus:border-primary"
            }`}
            autoComplete="off"
            aria-label="From location"
          />
          {fromSelected && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          {fromOpen && fromSuggestions.length > 0 && (
            <SuggestionDropdown
              items={fromSuggestions}
              onSelect={(item) => {
                setFromSelected(item);
                setFromQuery(item.name);
                setFromOpen(false);
                setFromSuggestions([]);
              }}
            />
          )}
        </div>
      </div>

      {/* Swap button */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={handleSwap}
          className="w-10 h-10 rounded-xl bg-muted border-2 border-transparent hover:border-primary/30 flex items-center justify-center text-muted-foreground hover:text-primary transition-all"
          aria-label="Swap from and to"
          title="Swap"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </button>
      </div>

      {/* TO input */}
      <div className="flex flex-col gap-1.5" ref={toRef}>
        <label className="text-xs font-bold text-foreground uppercase tracking-wider">
          To
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-destructive" style={{ boxShadow: "0 0 8px #dc2626" }} />
          <input
            type="text"
            placeholder="Enter destination..."
            value={toQuery}
            onChange={(e) => {
              setToQuery(e.target.value);
              setToSelected(null);
            }}
            onFocus={() => toSuggestions.length > 0 && setToOpen(true)}
            className={`w-full bg-muted text-foreground text-sm pl-9 pr-10 py-3 rounded-xl border-2 transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-0 ${
              toSelected ? "border-destructive/50 focus:border-destructive" : "border-transparent focus:border-primary"
            }`}
            autoComplete="off"
            aria-label="To location"
          />
          {toSelected && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg className="w-5 h-5 text-destructive" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          {toOpen && toSuggestions.length > 0 && (
            <SuggestionDropdown
              items={toSuggestions}
              onSelect={(item) => {
                setToSelected(item);
                setToQuery(item.name);
                setToOpen(false);
                setToSuggestions([]);
              }}
            />
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mt-2">
        <button
          type="button"
          onClick={handleFindRoute}
          disabled={!fromSelected || !toSelected || isRouting}
          className="flex-1 font-bold text-sm bg-primary text-primary-foreground px-4 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-color-primary"
        >
          {isRouting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Calculating...
            </span>
          ) : (
            "Get Directions"
          )}
        </button>
        {(fromQuery || toQuery) && (
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-3 rounded-xl bg-muted border-2 border-transparent hover:border-destructive/30 text-muted-foreground hover:text-destructive transition-all"
            aria-label="Clear route"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Error */}
      {routeError && (
        <div className="rounded-xl bg-destructive/10 border-2 border-destructive/30 px-4 py-3 text-sm font-medium text-destructive">
          {routeError}
        </div>
      )}
    </div>
  );
}

function SuggestionDropdown({
  items,
  onSelect,
}: {
  items: GeoResult[];
  onSelect: (item: GeoResult) => void;
}) {
  return (
    <div
      className="absolute top-full left-0 right-0 z-50 mt-2 bg-card border border-border rounded-xl shadow-bold overflow-hidden max-h-52 overflow-y-auto"
      role="listbox"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="option"
          className="px-4 py-3 text-left w-full hover:bg-primary/5 transition-colors border-b border-border/50 last:border-b-0"
          onClick={() => onSelect(item)}
        >
          <span className="block text-sm font-semibold text-foreground truncate">{item.name}</span>
          <span className="block text-xs text-muted-foreground truncate mt-0.5">
            {item.fullName.split(",").slice(0, 3).join(", ")}
          </span>
        </button>
      ))}
    </div>
  );
}

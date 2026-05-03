"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import type { Map as LeafletMap } from "leaflet";
import BottomDrawer from "@/components/BottomDrawer";
import InstructionBanner from "@/components/InstructionBanner";
import MapControls from "@/components/MapControls";

const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 w-full h-full flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-muted-foreground text-sm font-medium">Loading Map...</span>
      </div>
    </div>
  ),
});

type MetroStation = { id: string; name: string; lat: number; lng: number };
type MetroLine = { id: string; name: string; color: string; stations: MetroStation[] };
type MetroTrain = {
  id: string; lineId: string; lineName: string; color: string;
  currentLat: number; currentLng: number; fromStation: string;
  toStation: string; progress: number; speed: string; passengers: number; status: string;
};
type TrainStop = { id: string; name: string; lat: number; lng: number };
type MMTSRoute = { id: string; name: string; color: string; stops: TrainStop[] };
type TrainPosition = {
  id: string; type: "mmts" | "express"; name: string; color: string;
  currentLat: number; currentLng: number; fromStation: string;
  toStation: string; progress: number; delay: string; speed: string; passengers: number; status: string;
};
type BusStop = { id: string; name: string; lat: number; lng: number };
type BusRoute = { id: string; routeNo: string; name: string; color: string; stops: BusStop[] };
type BusPosition = {
  id: string; routeId: string; routeNo: string; routeName: string; color: string;
  currentLat: number; currentLng: number; fromStop: string; toStop: string;
  nextStop: string; progress: number; eta: string; delay: string; speed: string;
  passengers: number; capacity: number; status: string;
};
type SelectedVehicle = {
  type: string; id: string; name: string; from: string; to: string;
  status: string; delay?: string; speed: string; passengers: number; eta?: string; color: string;
} | null;
type RouteResult = {
  distanceKm: number;
  durationMinutes: number;
  steps: { instruction: string; distance: string; duration: string }[];
  coordinates: [number, number][];
};

export default function TrackerPage() {
  // Transport data
  const [metroLines, setMetroLines] = useState<Record<string, MetroLine>>({});
  const [metroTrains, setMetroTrains] = useState<Record<string, MetroTrain[]>>({});
  const [trainRoutes, setTrainRoutes] = useState<MMTSRoute[]>([]);
  const [trainPositions, setTrainPositions] = useState<{ mmts: TrainPosition[]; express: TrainPosition[] }>({ mmts: [], express: [] });
  const [busRoutes, setBusRoutes] = useState<BusRoute[]>([]);
  const [busPositions, setBusPositions] = useState<BusPosition[]>([]);

  // UI state
  const [showMetro, setShowMetro] = useState(true);
  const [showTrains, setShowTrains] = useState(true);
  const [showBuses, setShowBuses] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<SelectedVehicle>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRouting, setIsRouting] = useState(false);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [routeOverlay, setRouteOverlay] = useState<{ coordinates: [number, number][] } | null>(null);
  const [drawerTab, setDrawerTab] = useState<"route" | "layers" | "info">("route");
  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const mapInstanceRef = useRef<LeafletMap | null>(null);

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [metroRes, trainsRes, busesRes] = await Promise.all([
        fetch("/api/metro"),
        fetch("/api/trains"),
        fetch("/api/buses"),
      ]);
      const [metroData, trainsData, busesData] = await Promise.all([
        metroRes.json(),
        trainsRes.json(),
        busesRes.json(),
      ]);
      if (metroData.success) { setMetroLines(metroData.lines); setMetroTrains(metroData.trains); }
      if (trainsData.success) { setTrainRoutes(trainsData.routes); setTrainPositions(trainsData.trains); }
      if (busesData.success) { setBusRoutes(busesData.routes); setBusPositions(busesData.buses); }
    } catch (err) {
      console.error("Failed to fetch transit data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchAllData(); }, [fetchAllData]);
  useEffect(() => {
    const interval = setInterval(fetchAllData, 25000);
    return () => clearInterval(interval);
  }, [fetchAllData]);

  const handleRouteFound = useCallback((route: RouteResult | null) => {
    setRouteResult(route);
    setIsRouting(false);
    setRouteOverlay(route ? { coordinates: route.coordinates } : null);
    if (route) setDrawerExpanded(true);
  }, []);

  const handleVehicleSelect = useCallback((vehicle: SelectedVehicle) => {
    setSelectedVehicle(vehicle);
    if (vehicle) {
      setDrawerTab("info");
      setDrawerExpanded(true);
    }
  }, []);

  // Map control handlers
  const handleRecenter = useCallback(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView([17.385, 78.4867], 12, { animate: true });
  }, []);

  const handleZoomIn = useCallback(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.zoomOut();
  }, []);

  // Get map instance from window shim
  useEffect(() => {
    const checkMap = setInterval(() => {
      if (typeof window !== "undefined" && (window as unknown as Record<string, unknown>).__hyd_map_instance) {
        mapInstanceRef.current = (window as unknown as Record<string, unknown>).__hyd_map_instance as LeafletMap;
        clearInterval(checkMap);
      }
    }, 300);
    return () => clearInterval(checkMap);
  }, []);

  const activeCount = {
    metro: Object.values(metroTrains).reduce((acc, arr) => acc + arr.length, 0),
    trains: (trainPositions.mmts?.length ?? 0) + (trainPositions.express?.length ?? 0),
    buses: busPositions.length,
  };

  return (
    <div className="flex flex-col bg-background overflow-hidden select-none" style={{ height: "calc(100vh - 128px)" }}>
      {/* MAP — fills remaining space */}
      <div className="flex-1 relative overflow-hidden min-h-0" style={{ minHeight: "300px" }}>
        <Map
          metroLines={metroLines}
          metroTrains={metroTrains}
          trainRoutes={trainRoutes}
          trainPositions={trainPositions}
          busRoutes={busRoutes}
          busPositions={busPositions}
          showMetro={showMetro}
          showTrains={showTrains}
          showBuses={showBuses}
          routeOverlay={routeOverlay}
          onVehicleSelect={handleVehicleSelect}
        />

        {/* TOP — instruction banner */}
        <div className="absolute top-4 left-4 right-16 z-20">
          <InstructionBanner route={routeResult} isRouting={isRouting} />
        </div>

        {/* TOP RIGHT — settings */}
        <button
          type="button"
          aria-label="Settings"
          className="absolute top-4 right-4 z-20 w-12 h-12 rounded-2xl bg-card shadow-bold border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>

        {/* LEFT — map controls */}
        <div className="absolute left-4 top-24 z-20">
          <MapControls
            onRecenter={handleRecenter}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
          />
        </div>

        {/* BOTTOM LEFT — live stats */}
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-4 bg-card shadow-bold border border-border rounded-2xl px-4 py-3">
          <StatBadge color="#dc2626" count={activeCount.metro} label="Metro" />
          <div className="w-px h-6 bg-border" />
          <StatBadge color="#7c3aed" count={activeCount.trains} label="Trains" />
          <div className="w-px h-6 bg-border" />
          <StatBadge color="#0891b2" count={activeCount.buses} label="Buses" />
          {isLoading && (
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin ml-2" />
          )}
        </div>

        {/* BOTTOM RIGHT — refresh */}
        <button
          type="button"
          onClick={fetchAllData}
          aria-label="Refresh data"
          className="absolute bottom-4 right-4 z-20 w-12 h-12 rounded-2xl bg-card shadow-bold border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition-all"
        >
          <svg className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 4v6h-6M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
          </svg>
        </button>
      </div>

      {/* BOTTOM DRAWER */}
      <BottomDrawer
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onRouteFound={handleRouteFound}
        routeResult={routeResult}
        selectedVehicle={selectedVehicle}
        onClearVehicle={() => setSelectedVehicle(null)}
        showMetro={showMetro}
        showTrains={showTrains}
        showBuses={showBuses}
        onToggleMetro={() => setShowMetro((v) => !v)}
        onToggleTrains={() => setShowTrains((v) => !v)}
        onToggleBuses={() => setShowBuses((v) => !v)}
        isExpanded={drawerExpanded}
        onToggleExpand={() => setDrawerExpanded((v) => !v)}
      />

    </div>
  );
}

function StatBadge({ color, count, label }: { color: string; count: number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="w-3 h-3 rounded-full"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }}
      />
      <div className="flex flex-col">
        <span className="text-sm font-bold text-foreground leading-none">{count}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}

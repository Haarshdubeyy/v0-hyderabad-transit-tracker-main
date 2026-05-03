"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";

type Station = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

type MetroLine = {
  id: string;
  name: string;
  color: string;
  stations: Station[];
};

type MetroTrain = {
  id: string;
  lineId: string;
  lineName: string;
  color: string;
  currentLat: number;
  currentLng: number;
  fromStation: string;
  toStation: string;
  progress: number;
  speed: string;
  passengers: number;
  status: string;
};

type TrainStop = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

type MMTSRoute = {
  id: string;
  name: string;
  color: string;
  stops: TrainStop[];
};

type TrainPosition = {
  id: string;
  type: "mmts" | "express";
  name: string;
  color: string;
  currentLat: number;
  currentLng: number;
  fromStation: string;
  toStation: string;
  progress: number;
  delay: string;
  speed: string;
  passengers: number;
  status: string;
};

type BusStop = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

type BusRoute = {
  id: string;
  routeNo: string;
  name: string;
  color: string;
  stops: BusStop[];
};

type BusPosition = {
  id: string;
  routeId: string;
  routeNo: string;
  routeName: string;
  color: string;
  currentLat: number;
  currentLng: number;
  fromStop: string;
  toStop: string;
  nextStop: string;
  progress: number;
  eta: string;
  delay: string;
  speed: string;
  passengers: number;
  capacity: number;
  status: string;
};

type RouteOverlay = {
  coordinates: [number, number][];
} | null;

type MapProps = {
  metroLines: Record<string, MetroLine>;
  metroTrains: Record<string, MetroTrain[]>;
  trainRoutes: MMTSRoute[];
  trainPositions: { mmts: TrainPosition[]; express: TrainPosition[] };
  busRoutes: BusRoute[];
  busPositions: BusPosition[];
  showMetro: boolean;
  showTrains: boolean;
  showBuses: boolean;
  routeOverlay?: RouteOverlay;
  onVehicleSelect: (vehicle: {
    type: string;
    id: string;
    name: string;
    from: string;
    to: string;
    status: string;
    delay?: string;
    speed: string;
    passengers: number;
    eta?: string;
    color: string;
  } | null) => void;
};

export default function Map({
  metroLines,
  metroTrains,
  trainRoutes,
  trainPositions,
  busRoutes,
  busPositions,
  showMetro,
  showTrains,
  showBuses,
  routeOverlay,
  onVehicleSelect,
}: MapProps) {
  const mapRef = useRef<LeafletMap | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<{ remove: () => void }[]>([]);
  const routeLayerRef = useRef<{ remove: () => void }[]>([]);

  // Initialize map
  useEffect(() => {
    if (typeof window === "undefined") return;
    // Prevent double initialization
    if (mapRef.current) return;

    const initMap = async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (!mapContainerRef.current) return;

      // Check if container already has a map
      const container = mapContainerRef.current as HTMLElement & { _leaflet_id?: number };
      if (container._leaflet_id) {
        // Container already initialized, skip
        return;
      }

      const map = L.map(mapContainerRef.current, {
        center: [17.385, 78.4867],
        zoom: 12,
        zoomControl: false,
      });

      // Light/White CartoDB Positron tiles - no API key needed
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);

      // Custom zoom control
      L.control.zoom({ position: "bottomright" }).addTo(map);

      mapRef.current = map;
      // Expose for external map controls (zoom/recenter buttons)
      (window as unknown as Record<string, unknown>).__hyd_map_instance = map;
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Draw/clear route overlay
  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    const drawRoute = async () => {
      const L = (await import("leaflet")).default;
      const map = mapRef.current;
      if (!map) return;33

      // Remove old route layers
      routeLayerRef.current.forEach((layer) => {
        try { map.removeLayer(layer as Parameters<typeof map.removeLayer>[0]); } catch { /* already removed */ }
      });
      routeLayerRef.current = [];

      if (!routeOverlay?.coordinates?.length) return;

      const coords = routeOverlay.coordinates as [number, number][];

      // Draw the route as a thick glow + line on top (bold primary blue)
      const glow = L.polyline(coords, {
        color: "#0066FF",
        weight: 12,
        opacity: 0.25,
      }).addTo(map);

      const line = L.polyline(coords, {
        color: "#0066FF",
        weight: 5,
        opacity: 1,
      }).addTo(map);

      // Origin marker
      const originIcon = L.divIcon({
        html: `<div style="background:#22c55e;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 10px #22c55e;"></div>`,
        className: "",
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      // Destination marker
      const destIcon = L.divIcon({
        html: `<div style="background:#ef4444;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 10px #ef4444;"></div>`,
        className: "",
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const originMarker = L.marker(coords[0], { icon: originIcon, zIndexOffset: 1000 }).addTo(map);
      const destMarker = L.marker(coords[coords.length - 1], { icon: destIcon, zIndexOffset: 1000 }).addTo(map);

      routeLayerRef.current.push(
        glow as unknown as { remove: () => void },
        line as unknown as { remove: () => void },
        originMarker as unknown as { remove: () => void },
        destMarker as unknown as { remove: () => void },
      );

      // Fit map to route bounds
      map.fitBounds(L.polyline(coords).getBounds(), { padding: [50, 50] });
    };

    drawRoute();
  }, [routeOverlay]);

  // Update layers when data changes
  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    const updateLayers = async () => {
      const L = (await import("leaflet")).default;
      const map = mapRef.current;
      if (!map) return;

      // Remove old layers
      layersRef.current.forEach((layer) => {
        try {
          map.removeLayer(layer as Parameters<typeof map.removeLayer>[0]);
        } catch {
          // already removed
        }
      });
      layersRef.current = [];

      const createSvgIcon = (svgContent: string, size = 32) =>
        L.divIcon({
          html: svgContent,
          className: "",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -size / 2],
        });

      // --- METRO LINES ---
      if (showMetro && metroLines) {
        for (const line of Object.values(metroLines)) {
          const latlngs = line.stations.map((s) => [s.lat, s.lng] as [number, number]);
          const polyline = L.polyline(latlngs, {
            color: line.color,
            weight: 4,
            opacity: 0.8,
          }).addTo(map);
          layersRef.current.push(polyline as unknown as { remove: () => void });

          // Station dots
          for (const station of line.stations) {
            const dot = L.circleMarker([station.lat, station.lng], {
              radius: 5,
              fillColor: line.color,
              color: "#ffffff",
              weight: 2,
              fillOpacity: 1,
            })
              .bindTooltip(station.name, {
                permanent: false,
                direction: "top",
                className: "modern-tooltip",
              })
              .addTo(map);
            layersRef.current.push(dot as unknown as { remove: () => void });
          }
        }

        // Metro train markers
        if (metroTrains) {
          for (const lineTrains of Object.values(metroTrains)) {
            for (const train of lineTrains) {
              const icon = createSvgIcon(
                `<div style="
                  background:${train.color};
                  border-radius:8px;
                  width:32px;height:24px;
                  display:flex;align-items:center;justify-content:center;
                  font-size:11px;font-weight:700;color:#fff;
                  box-shadow:0 3px 12px ${train.color}60;
                  font-family:system-ui;
                  border:2px solid #fff;
                ">M</div>`,
                32
              );
              const marker = L.marker([train.currentLat, train.currentLng], { icon })
                .bindPopup(
                  `<div style="font-family:system-ui;min-width:200px;">
                    <div style="background:${train.color};color:#fff;padding:12px 16px;font-size:13px;font-weight:700;letter-spacing:0.5px;">
                      METRO &bull; ${train.lineName}
                    </div>
                    <div style="padding:14px 16px;font-size:13px;line-height:1.7;color:#1a1a2e;">
                      <div style="font-weight:600;margin-bottom:8px;">${train.fromStation} &rarr; ${train.toStation}</div>
                      <div style="color:#64748b;font-size:12px;">
                        <div>Status: <span style="color:#1a1a2e;font-weight:500;">${train.status}</span></div>
                        <div>Speed: <span style="color:#1a1a2e;font-weight:500;">${train.speed}</span></div>
                        <div>Passengers: <span style="color:#1a1a2e;font-weight:500;">${train.passengers}</span></div>
                      </div>
                    </div>
                  </div>`,
                  { className: "modern-popup" }
                )
                .on("click", () => {
                  onVehicleSelect({
                    type: "Metro",
                    id: train.id,
                    name: train.lineName,
                    from: train.fromStation,
                    to: train.toStation,
                    status: train.status,
                    speed: train.speed,
                    passengers: train.passengers,
                    color: train.color,
                  });
                })
                .addTo(map);
              layersRef.current.push(marker as unknown as { remove: () => void });
            }
          }
        }
      }

      // --- TRAIN ROUTES (MMTS) ---
      if (showTrains && trainRoutes) {
        for (const route of trainRoutes) {
          const latlngs = route.stops.map((s) => [s.lat, s.lng] as [number, number]);
          const polyline = L.polyline(latlngs, {
            color: route.color,
            weight: 3,
            opacity: 0.7,
            dashArray: "8 4",
          }).addTo(map);
          layersRef.current.push(polyline as unknown as { remove: () => void });

          for (const stop of route.stops) {
            const dot = L.circleMarker([stop.lat, stop.lng], {
              radius: 3,
              fillColor: route.color,
              color: "#0c1222",
              weight: 2,
              fillOpacity: 1,
            })
              .bindTooltip(stop.name, { permanent: false, direction: "top", className: "modern-tooltip" })
              .addTo(map);
            layersRef.current.push(dot as unknown as { remove: () => void });
          }
        }

        // MMTS train markers
        if (trainPositions?.mmts) {
          for (const train of trainPositions.mmts) {
            const icon = createSvgIcon(
              `<div style="
                background:${train.color};
                border-radius:6px;
                width:28px;height:20px;
                display:flex;align-items:center;justify-content:center;
                font-size:10px;font-weight:600;color:#fff;
                box-shadow:0 2px 8px ${train.color}80;
                font-family:system-ui;
              ">T</div>`,
              28
            );
            const marker = L.marker([train.currentLat, train.currentLng], { icon })
              .bindPopup(
                `<div style="font-family:system-ui;min-width:180px;">
                  <div style="background:${train.color};color:#fff;padding:8px 12px;border-radius:6px 6px 0 0;font-size:12px;font-weight:600;">
                    MMTS &mdash; ${train.name}
                  </div>
                  <div style="padding:10px 12px;font-size:12px;line-height:1.6;">
                    <b>${train.fromStation}</b> &rarr; <b>${train.toStation}</b><br/>
                    Status: ${train.status}<br/>
                    Delay: ${train.delay}<br/>
                    Speed: ${train.speed}
                  </div>
                </div>`,
                { className: "modern-popup" }
              )
              .on("click", () => {
                onVehicleSelect({
                  type: "Train (MMTS)",
                  id: train.id,
                  name: train.name,
                  from: train.fromStation,
                  to: train.toStation,
                  status: train.status,
                  delay: train.delay,
                  speed: train.speed,
                  passengers: train.passengers,
                  color: train.color,
                });
              })
              .addTo(map);
            layersRef.current.push(marker as unknown as { remove: () => void });
          }
        }

        // Express train markers
        if (trainPositions?.express) {
          for (const train of trainPositions.express) {
            const icon = createSvgIcon(
              `<div style="
                background:${train.color};
                border-radius:6px;
                width:36px;height:20px;
                display:flex;align-items:center;justify-content:center;
                font-size:9px;font-weight:600;color:#fff;
                box-shadow:0 2px 8px ${train.color}80;
                font-family:system-ui;
              ">EXP</div>`,
              36
            );
            const marker = L.marker([train.currentLat, train.currentLng], { icon })
              .bindPopup(
                `<div style="font-family:system-ui;min-width:180px;">
                  <div style="background:${train.color};color:#fff;padding:8px 12px;border-radius:6px 6px 0 0;font-size:12px;font-weight:600;">
                    Express &mdash; ${train.name}
                  </div>
                  <div style="padding:10px 12px;font-size:12px;line-height:1.6;">
                    <b>${train.fromStation}</b> &rarr; <b>${train.toStation}</b><br/>
                    Status: ${train.status}<br/>
                    Delay: ${train.delay}<br/>
                    Speed: ${train.speed}
                  </div>
                </div>`,
                { className: "modern-popup" }
              )
              .on("click", () => {
                onVehicleSelect({
                  type: "Express Train",
                  id: train.id,
                  name: train.name,
                  from: train.fromStation,
                  to: train.toStation,
                  status: train.status,
                  delay: train.delay,
                  speed: train.speed,
                  passengers: train.passengers,
                  color: train.color,
                });
              })
              .addTo(map);
            layersRef.current.push(marker as unknown as { remove: () => void });
          }
        }
      }

      // --- BUS ROUTES ---
      if (showBuses && busRoutes) {
        for (const route of busRoutes) {
          const latlngs = route.stops.map((s) => [s.lat, s.lng] as [number, number]);
          const polyline = L.polyline(latlngs, {
            color: route.color,
            weight: 2,
            opacity: 0.6,
            dashArray: "4 6",
          }).addTo(map);
          layersRef.current.push(polyline as unknown as { remove: () => void });
        }

        // Bus markers
        if (busPositions) {
          for (const bus of busPositions) {
            const icon = createSvgIcon(
              `<div style="
                background:${bus.color};
                border-radius:6px;
                width:32px;height:20px;
                display:flex;align-items:center;justify-content:center;
                font-size:9px;font-weight:600;color:#0c1222;
                box-shadow:0 2px 8px ${bus.color}80;
                font-family:system-ui;
              ">${bus.routeNo}</div>`,
              32
            );
            const marker = L.marker([bus.currentLat, bus.currentLng], { icon })
              .bindPopup(
                `<div style="font-family:system-ui;min-width:180px;">
                  <div style="background:${bus.color};color:#0c1222;padding:8px 12px;border-radius:6px 6px 0 0;font-size:12px;font-weight:600;">
                    Bus ${bus.routeNo} &mdash; TSRTC
                  </div>
                  <div style="padding:10px 12px;font-size:12px;line-height:1.6;">
                    ${bus.routeName}<br/>
                    <b>${bus.fromStop}</b> &rarr; <b>${bus.toStop}</b><br/>
                    Status: ${bus.status}<br/>
                    ETA: ${bus.eta} | Delay: ${bus.delay}<br/>
                    Passengers: ${bus.passengers}/${bus.capacity}
                  </div>
                </div>`,
                { className: "modern-popup" }
              )
              .on("click", () => {
                onVehicleSelect({
                  type: "Bus (TSRTC)",
                  id: bus.id,
                  name: `Route ${bus.routeNo} — ${bus.routeName}`,
                  from: bus.fromStop,
                  to: bus.toStop,
                  status: bus.status,
                  delay: bus.delay,
                  speed: bus.speed,
                  passengers: bus.passengers,
                  eta: bus.eta,
                  color: bus.color,
                });
              })
              .addTo(map);
            layersRef.current.push(marker as unknown as { remove: () => void });
          }
        }
      }
    };

    updateLayers();
  }, [metroLines, metroTrains, trainRoutes, trainPositions, busRoutes, busPositions, showMetro, showTrains, showBuses, onVehicleSelect]);

  return (
    <div className="relative w-full h-full" style={{ minHeight: "100%" }}>
      <style>{`
        .modern-tooltip {
          background: #ffffff !important;
          color: #1a1a2e !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 8px !important;
          font-family: system-ui, -apple-system, sans-serif !important;
          font-size: 12px !important;
          font-weight: 600 !important;
          box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important;
          padding: 6px 12px !important;
        }
        .modern-tooltip::before {
          display: none !important;
        }
        .modern-popup .leaflet-popup-content-wrapper {
          background: #ffffff !important;
          border: none !important;
          border-radius: 12px !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.15) !important;
          padding: 0 !important;
          overflow: hidden !important;
        }
        .modern-popup .leaflet-popup-content {
          margin: 0 !important;
          font-family: system-ui, -apple-system, sans-serif !important;
          font-size: 13px !important;
          line-height: 1.5 !important;
          color: #1a1a2e !important;
        }
        .modern-popup .leaflet-popup-tip {
          background: #ffffff !important;
          border: none !important;
          box-shadow: 0 4px 8px rgba(0,0,0,0.1) !important;
        }
        .leaflet-popup-close-button {
          color: #64748b !important;
          font-weight: 400 !important;
        }
        .leaflet-popup-close-button:hover {
          color: #1a1a2e !important;
        }
        .leaflet-control-zoom {
          border: none !important;
          box-shadow: 0 2px 12px rgba(0,0,0,0.1) !important;
          border-radius: 12px !important;
          overflow: hidden !important;
        }
        .leaflet-control-zoom a {
          background: #ffffff !important;
          border: none !important;
          border-bottom: 1px solid #e2e8f0 !important;
          color: #1a1a2e !important;
          font-weight: 600 !important;
          width: 36px !important;
          height: 36px !important;
          line-height: 36px !important;
        }
        .leaflet-control-zoom a:last-child {
          border-bottom: none !important;
        }
        .leaflet-control-zoom a:hover {
          background: #f1f5f9 !important;
          color: #0066FF !important;
        }
      `}</style>
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}

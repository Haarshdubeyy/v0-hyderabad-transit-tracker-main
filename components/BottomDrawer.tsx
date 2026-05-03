"use client";

import RoutePlanner from "@/components/RoutePlanner";

type RouteResult = {
  distanceKm: number;
  durationMinutes: number;
  steps: { instruction: string; distance: string; duration: string }[];
  coordinates: [number, number][];
};

type SelectedVehicle = {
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
} | null;

type BottomDrawerProps = {
  activeTab: "route" | "layers" | "info";
  onTabChange: (tab: "route" | "layers" | "info") => void;
  onRouteFound: (route: RouteResult | null) => void;
  routeResult: RouteResult | null;
  selectedVehicle: SelectedVehicle;
  onClearVehicle: () => void;
  showMetro: boolean;
  showTrains: boolean;
  showBuses: boolean;
  onToggleMetro: () => void;
  onToggleTrains: () => void;
  onToggleBuses: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
};

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function BottomDrawer({
  activeTab,
  onTabChange,
  onRouteFound,
  routeResult,
  selectedVehicle,
  onClearVehicle,
  showMetro,
  showTrains,
  showBuses,
  onToggleMetro,
  onToggleTrains,
  onToggleBuses,
  isExpanded,
  onToggleExpand,
}: BottomDrawerProps) {
  return (
    <div
      className={`
        flex flex-col bg-card border-t border-border shadow-bold
        transition-all duration-300 ease-out
        ${isExpanded ? "max-h-[70vh]" : "max-h-[42vh]"}
        overflow-hidden
      `}
    >
      {/* Handle + Tabs */}
      <div className="relative flex items-center justify-center px-4 pt-3 pb-2 shrink-0">
        {/* Drag handle */}
        <button
          type="button"
          onClick={onToggleExpand}
          className="absolute left-1/2 -translate-x-1/2 top-2 w-12 h-1.5 rounded-full bg-border hover:bg-primary/40 transition-colors"
          aria-label={isExpanded ? "Collapse panel" : "Expand panel"}
        />

        {/* Tab pills */}
        <div className="flex gap-1 mt-3 w-full max-w-md mx-auto bg-muted p-1 rounded-xl">
          {(["route", "layers", "info"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`
                flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all
                ${activeTab === tab
                  ? "bg-primary text-primary-foreground shadow-color-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-background"
                }
              `}
            >
              {tab === "route" ? "Route" : tab === "layers" ? "Layers" : "Info"}
            </button>
          ))}
        </div>
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {activeTab === "route" && (
          <div className="flex flex-col gap-4 pt-2">
            <RoutePlanner onRouteFound={onRouteFound} />

            {routeResult && (
              <div className="flex flex-col gap-3 mt-2">
                {/* ETA / Distance cards */}
                <div className="flex gap-3">
                  <div className="flex-1 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col items-center py-4">
                    <span className="text-2xl font-bold text-primary">{formatDuration(routeResult.durationMinutes)}</span>
                    <span className="text-xs text-muted-foreground mt-1 font-medium">Estimated Time</span>
                  </div>
                  <div className="flex-1 rounded-2xl bg-muted border border-border flex flex-col items-center py-4">
                    <span className="text-2xl font-bold text-foreground">{routeResult.distanceKm} km</span>
                    <span className="text-xs text-muted-foreground mt-1 font-medium">Total Distance</span>
                  </div>
                </div>

                {/* Steps */}
                {routeResult.steps.length > 0 && (
                  <div className="rounded-2xl bg-muted/50 border border-border overflow-hidden">
                    <div className="px-4 py-3 border-b border-border bg-muted">
                      <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                        {routeResult.steps.length} Directions
                      </span>
                    </div>
                    {routeResult.steps.slice(0, 6).map((step, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 px-4 py-3 border-b border-border/50 last:border-b-0"
                      >
                        <div className="w-6 h-6 shrink-0 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground leading-snug">
                            {step.instruction.replace(/<[^>]*>/g, "")}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{step.distance} &middot; {step.duration}</p>
                        </div>
                      </div>
                    ))}
                    {routeResult.steps.length > 6 && (
                      <div className="px-4 py-3 text-sm font-medium text-primary text-center bg-primary/5">
                        +{routeResult.steps.length - 6} more directions
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "layers" && (
          <div className="flex flex-col gap-4 pt-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Transit Layers</p>
            <div className="flex flex-col gap-2">
              <LayerToggle
                label="Metro Rail"
                sublabel="Red, Blue, Green lines"
                color="#dc2626"
                active={showMetro}
                onToggle={onToggleMetro}
              />
              <LayerToggle
                label="MMTS Trains"
                sublabel="Local & Express services"
                color="#7c3aed"
                active={showTrains}
                onToggle={onToggleTrains}
              />
              <LayerToggle
                label="TSRTC Buses"
                sublabel="City bus network"
                color="#0891b2"
                active={showBuses}
                onToggle={onToggleBuses}
              />
            </div>

            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mt-2">Map Legend</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { color: "#dc2626", label: "Metro Red", style: "solid" as const },
                { color: "#2563eb", label: "Metro Blue", style: "solid" as const },
                { color: "#16a34a", label: "Metro Green", style: "solid" as const },
                { color: "#7c3aed", label: "MMTS Routes", style: "dashed" as const },
                { color: "#0891b2", label: "Bus Routes", style: "dotted" as const },
                { color: "#0066FF", label: "Your Route", style: "solid" as const },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
                  <div
                    className="w-6 shrink-0"
                    style={{ borderTop: `3px ${item.style} ${item.color}` }}
                  />
                  <span className="text-xs font-medium text-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "info" && (
          <div className="flex flex-col gap-3 pt-3">
            {selectedVehicle ? (
              <div className="rounded-2xl overflow-hidden border border-border shadow-bold">
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ background: selectedVehicle.color, color: "#fff" }}
                >
                  <span className="text-sm font-bold uppercase tracking-wide">
                    {selectedVehicle.type}
                  </span>
                  <button
                    type="button"
                    onClick={onClearVehicle}
                    className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                    aria-label="Close"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="px-4 py-4 bg-card flex flex-col gap-3">
                  <p className="font-bold text-lg text-foreground leading-tight">{selectedVehicle.name}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "From", value: selectedVehicle.from },
                      { label: "To", value: selectedVehicle.to },
                      { label: "Status", value: selectedVehicle.status },
                      ...(selectedVehicle.delay ? [{ label: "Delay", value: selectedVehicle.delay }] : []),
                      ...(selectedVehicle.eta ? [{ label: "ETA", value: selectedVehicle.eta }] : []),
                      { label: "Speed", value: selectedVehicle.speed },
                      { label: "Passengers", value: String(selectedVehicle.passengers) },
                    ].map((row) => (
                      <div key={row.label} className="flex flex-col">
                        <span className="text-xs text-muted-foreground font-medium">{row.label}</span>
                        <span className="text-sm font-semibold text-foreground">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 py-12 text-muted-foreground">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold text-foreground">No vehicle selected</p>
                  <p className="text-sm text-muted-foreground mt-1">Tap any vehicle on the map to view details</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function LayerToggle({
  label,
  sublabel,
  color,
  active,
  onToggle,
}: {
  label: string;
  sublabel: string;
  color: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`
        flex items-center gap-4 p-4 w-full text-left rounded-2xl border transition-all
        ${active
          ? "bg-card border-border shadow-bold"
          : "bg-muted/30 border-transparent hover:bg-muted/50"
        }
      `}
    >
      <div
        className="w-4 h-4 rounded-full shrink-0 transition-all"
        style={{
          background: active ? color : "#cbd5e1",
          boxShadow: active ? `0 0 12px ${color}` : "none",
        }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground">{sublabel}</div>
      </div>
      <div
        className={`text-xs font-bold px-3 py-1 rounded-full transition-all ${
          active
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {active ? "ON" : "OFF"}
      </div>
    </button>
  );
}

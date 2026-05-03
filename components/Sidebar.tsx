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

type SidebarProps = {
  showMetro: boolean;
  showTrains: boolean;
  showBuses: boolean;
  onToggleMetro: () => void;
  onToggleTrains: () => void;
  onToggleBuses: () => void;
  selectedVehicle: SelectedVehicle;
  onClearSelection: () => void;
  isLoading: boolean;
  onRouteFound: (route: RouteResult | null) => void;
};

export default function Sidebar({
  showMetro,
  showTrains,
  showBuses,
  onToggleMetro,
  onToggleTrains,
  onToggleBuses,
  selectedVehicle,
  onClearSelection,
  isLoading,
  onRouteFound,
}: SidebarProps) {
  return (
    <aside className="w-80 shrink-0 bg-card border-r border-border flex flex-col overflow-y-auto">
      {/* Route Planner Panel */}
      <div className="p-5 border-b border-border">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Route Planner
        </h2>
        <RoutePlanner onRouteFound={onRouteFound} />
      </div>

      {/* Transport Filters */}
      <div className="p-5 border-b border-border">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Show / Hide
        </h2>
        <div className="flex flex-col gap-2">
          <FilterToggle
            label="Metro"
            sublabel="Hyderabad Metro Rail"
            color="#ef4444"
            active={showMetro}
            onToggle={onToggleMetro}
          />
          <FilterToggle
            label="Trains"
            sublabel="MMTS + Express"
            color="#3b82f6"
            active={showTrains}
            onToggle={onToggleTrains}
          />
          <FilterToggle
            label="Buses"
            sublabel="TSRTC City Buses"
            color="#22d3ee"
            active={showBuses}
            onToggle={onToggleBuses}
          />
        </div>
      </div>

      {/* Map Legend */}
      <div className="p-5 border-b border-border">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Legend
        </h2>
        <div className="flex flex-col gap-2.5">
          <LegendItem color="#ef4444" label="Red Line (Metro)" lineStyle="solid" />
          <LegendItem color="#3b82f6" label="Blue Line (Metro)" lineStyle="solid" />
          <LegendItem color="#22c55e" label="Green Line (Metro)" lineStyle="solid" />
          <LegendItem color="#3b82f6" label="MMTS Routes" lineStyle="dashed" />
          <LegendItem color="#22d3ee" label="TSRTC Bus Routes" lineStyle="dotted" />
        </div>
        <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
          <MarkerLegend char="M" color="#ef4444" label="Metro Train" />
          <MarkerLegend char="T" color="#3b82f6" label="MMTS Train" />
          <MarkerLegend char="EXP" color="#dc2626" label="Express Train" />
          <MarkerLegend char="5" color="#22d3ee" label="Bus (route no.)" />
        </div>
      </div>

      {/* Selected Vehicle Info */}
      <div className="p-5 flex-1">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Vehicle Info
        </h2>
        {isLoading && !selectedVehicle && (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="shimmer h-10 rounded-lg" />
            ))}
          </div>
        )}
        {!selectedVehicle && !isLoading && (
          <div className="rounded-lg bg-muted/50 border border-border p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-muted mx-auto mb-3 flex items-center justify-center">
              <svg className="w-6 h-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <p className="text-sm font-medium text-foreground">Click any vehicle</p>
            <p className="text-xs text-muted-foreground mt-1">on the map to see details</p>
          </div>
        )}
        {selectedVehicle && (
          <div className="rounded-lg bg-muted/30 border border-border overflow-hidden">
            {/* Type badge */}
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{ background: `${selectedVehicle.color}15`, borderBottom: `1px solid ${selectedVehicle.color}30` }}
            >
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: selectedVehicle.color }}
              >
                {selectedVehicle.type}
              </span>
              <button
                onClick={onClearSelection}
                className="text-muted-foreground hover:text-foreground transition-colors"
                type="button"
                aria-label="Close vehicle info"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              <div className="font-medium text-foreground text-sm leading-tight">
                {selectedVehicle.name}
              </div>

              <InfoRow label="From" value={selectedVehicle.from} />
              <InfoRow label="To" value={selectedVehicle.to} />
              <InfoRow label="Status" value={selectedVehicle.status} />
              {selectedVehicle.delay && (
                <InfoRow
                  label="Delay"
                  value={selectedVehicle.delay}
                  highlight={selectedVehicle.delay !== "On Time"}
                />
              )}
              {selectedVehicle.eta && (
                <InfoRow label="ETA" value={selectedVehicle.eta} />
              )}
              <InfoRow label="Speed" value={selectedVehicle.speed} />
              <InfoRow label="Passengers" value={String(selectedVehicle.passengers)} />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-muted/30">
        <p className="text-xs text-muted-foreground text-center leading-relaxed">
          Data is simulated for demo purposes.
          <br />
          Not for navigation use.
        </p>
      </div>
    </aside>
  );
}

function FilterToggle({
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
      onClick={onToggle}
      type="button"
      className={`flex items-center gap-3 px-3 py-2.5 w-full text-left rounded-lg border transition-all ${
        active
          ? "bg-muted/50 border-border"
          : "bg-transparent border-transparent hover:bg-muted/30"
      }`}
    >
      <div
        className="w-3 h-3 rounded-full shrink-0 transition-all"
        style={{
          background: active ? color : "#475569",
          boxShadow: active ? `0 0 8px ${color}` : "none",
        }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground truncate">{sublabel}</div>
      </div>
      <div
        className={`text-xs font-mono px-2 py-0.5 rounded-full ${
          active
            ? "bg-primary/20 text-primary"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {active ? "ON" : "OFF"}
      </div>
    </button>
  );
}

function LegendItem({
  color,
  label,
  lineStyle,
}: {
  color: string;
  label: string;
  lineStyle: "solid" | "dashed" | "dotted";
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex-shrink-0 w-8 h-0"
        style={{ borderTop: `2px ${lineStyle} ${color}` }}
      />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function MarkerLegend({
  char,
  color,
  label,
}: {
  char: string;
  color: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="font-mono font-semibold text-xs px-1.5 py-0.5 rounded shrink-0 min-w-[28px] text-center"
        style={{ background: color, color: "#ffffff" }}
      >
        {char}
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={`text-xs font-medium text-right truncate ${
          highlight ? "text-destructive" : "text-foreground"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

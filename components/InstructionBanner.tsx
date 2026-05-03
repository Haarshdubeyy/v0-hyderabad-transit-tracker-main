"use client";

type RouteResult = {
  distanceKm: number;
  durationMinutes: number;
  steps: { instruction: string; distance: string; duration: string }[];
  coordinates: [number, number][];
};

type InstructionBannerProps = {
  route: RouteResult | null;
  isRouting: boolean;
};

function ArrowIcon({ instruction }: { instruction: string }) {
  const lower = instruction.toLowerCase();
  if (lower.includes("left")) {
    return (
      <svg className="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5m0 0l7 7m-7-7l7-7" />
      </svg>
    );
  }
  if (lower.includes("right")) {
    return (
      <svg className="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14m0 0l-7-7m7 7l-7 7" />
      </svg>
    );
  }
  if (lower.includes("arrive") || lower.includes("destination")) {
    return (
      <svg className="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
      </svg>
    );
  }
  // Default: straight
  return (
    <svg className="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 19V5m0 0l-5 5m5-5l5 5" />
    </svg>
  );
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function InstructionBanner({ route, isRouting }: InstructionBannerProps) {
  if (isRouting) {
    return (
      <div className="flex items-center gap-4 bg-primary text-primary-foreground rounded-2xl px-5 py-4 shadow-color-primary">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
        <span className="text-base font-semibold">Calculating your route...</span>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="flex items-center gap-4 bg-card text-foreground rounded-2xl px-5 py-4 shadow-bold border border-border">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold">Plan your route</span>
          <span className="text-xs text-muted-foreground">Enter origin and destination below</span>
        </div>
      </div>
    );
  }

  const firstStep = route.steps[0];

  return (
    <div className="flex items-center gap-4 bg-primary text-primary-foreground rounded-2xl px-5 py-4 shadow-color-primary">
      <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
        <ArrowIcon instruction={firstStep?.instruction ?? ""} />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-2xl font-bold leading-tight">{firstStep?.distance ?? route.distanceKm + " km"}</span>
        <span className="text-sm font-medium text-white/80 truncate">
          {firstStep?.instruction.replace(/<[^>]*>/g, "") ?? `${route.steps.length} directions`}
        </span>
      </div>
      <div className="flex flex-col items-end shrink-0 pl-4 border-l border-white/30">
        <span className="text-xl font-bold">{formatDuration(route.durationMinutes)}</span>
        <span className="text-xs text-white/70 font-medium">{route.distanceKm} km total</span>
      </div>
    </div>
  );
}

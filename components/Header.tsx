"use client";

type HeaderProps = {
  lastUpdated: Date | null;
  isLoading: boolean;
  activeCount: { metro: number; trains: number; buses: number };
};

export default function Header({ lastUpdated, isLoading, activeCount }: HeaderProps) {
  const total = activeCount.metro + activeCount.trains + activeCount.buses;

  return (
    <header className="bg-card border-b border-border z-50 relative">
      <div className="flex items-center justify-between px-6 py-4 gap-6">
        {/* Logo + Title */}
        <div className="flex items-center gap-4 min-w-0">
          {/* Charminar icon */}
          <div className="shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="15" y="28" width="10" height="12" fill="currentColor" className="text-primary" />
              <rect x="18" y="22" width="4" height="8" fill="currentColor" className="text-primary" />
              <polygon points="20,4 17,22 23,22" fill="currentColor" className="text-primary" />
              <rect x="13" y="20" width="3" height="8" fill="currentColor" className="text-primary" />
              <rect x="24" y="20" width="3" height="8" fill="currentColor" className="text-primary" />
              <polygon points="14.5,10 13,20 16,20" fill="currentColor" className="text-primary" />
              <polygon points="25.5,10 24,20 27,20" fill="currentColor" className="text-primary" />
              <path d="M16 32 Q20 28 24 32" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-background" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="font-semibold text-foreground leading-none text-lg tracking-tight">
              Hyderabad Smart Transit
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5 hidden sm:block">
              Real-time city tracker
            </p>
          </div>
        </div>

        {/* Live stats */}
        <div className="hidden lg:flex items-center gap-3">
          <StatChip label="Metro" count={activeCount.metro} color="#ef4444" />
          <StatChip label="Trains" count={activeCount.trains} color="#3b82f6" />
          <StatChip label="Buses" count={activeCount.buses} color="#22d3ee" />
        </div>

        {/* Status */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{
                background: isLoading ? "#fbbf24" : "#22c55e",
                boxShadow: isLoading ? "0 0 8px #fbbf24" : "0 0 8px #22c55e",
              }}
            />
            <span className="font-mono text-xs font-medium text-foreground">
              {isLoading ? "UPDATING" : "LIVE"}
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30">
            <span className="font-mono text-xs font-semibold text-primary">
              {total} Active
            </span>
          </div>

          {lastUpdated && (
            <div className="font-mono text-xs text-muted-foreground hidden xl:block">
              {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function StatChip({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50 border border-border">
      <span
        className="inline-block w-2 h-2 rounded-full"
        style={{ background: color, boxShadow: `0 0 6px ${color}` }}
      />
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-semibold text-foreground">{count}</span>
    </div>
  );
}

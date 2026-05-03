"use client";

type MapControlsProps = {
  onRecenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
};

export default function MapControls({ onRecenter, onZoomIn, onZoomOut }: MapControlsProps) {
  return (
    <div className="flex flex-col gap-2">
      {/* Recenter */}
      <button
        type="button"
        onClick={onRecenter}
        aria-label="Recenter map"
        className="w-12 h-12 rounded-2xl bg-card shadow-bold border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition-all"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <polygon points="3 11 22 2 13 21 11 13 3 11" />
        </svg>
      </button>

      {/* Zoom controls */}
      <div className="flex flex-col bg-card shadow-bold border border-border rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={onZoomIn}
          aria-label="Zoom in"
          className="w-12 h-11 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all border-b border-border"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          aria-label="Zoom out"
          className="w-12 h-11 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

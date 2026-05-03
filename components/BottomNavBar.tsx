"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Tab = {
  id: string;
  href: string;
  label: string;
  icon: React.ReactNode;
};

const tabs: Tab[] = [
  {
    id: "home",
    href: "/",
    label: "Home",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
        <path d="M9 21V12h6v9" />
      </svg>
    ),
  },
  {
    id: "layers",
    href: "/tracker?tab=layers",
    label: "Layers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    id: "tracker",
    href: "/tracker",
    label: "Map",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
      </svg>
    ),
  },
  {
    id: "route",
    href: "/tracker?tab=route",
    label: "Route",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="6" cy="19" r="2" />
        <circle cx="18" cy="5" r="2" />
        <path d="M6 17V7a4 4 0 014-4h4" />
        <path d="M18 7v10a4 4 0 01-4 4H6" />
      </svg>
    ),
  },
  {
    id: "info",
    href: "/tracker?tab=info",
    label: "Info",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4m0-4h.01" />
      </svg>
    ),
  },
];

export default function BottomNavBar() {
  const pathname = usePathname();

  return (
    <nav
      className="w-full h-16 bg-card border-t border-border flex items-stretch shadow-[0_-4px_24px_rgba(0,0,0,0.08)]"
      aria-label="Main navigation"
    >
      {tabs.map((tab) => {
        const isMap = tab.id === "tracker";
        const tabPath = tab.href.split("?")[0];
        const isActive = tabPath === "/" ? pathname === "/" : pathname.startsWith(tabPath);

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`
              flex-1 flex flex-col items-center justify-center gap-1 relative transition-all
              ${isMap
                ? "mx-1"
                : isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
              }
            `}
            aria-current={isActive ? "page" : undefined}
          >
            {isMap ? (
              <>
                {/* Elevated map button */}
                <span
                  className="absolute -top-5 w-14 h-14 rounded-2xl flex items-center justify-center text-white transition-transform hover:scale-105"
                  style={{
                    background: "#0066FF",
                    boxShadow: "0 4px 20px rgba(0,102,255,0.4)",
                  }}
                >
                  {tab.icon}
                </span>
              </>
            ) : (
              <>
                {/* Active indicator bar */}
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-primary" />
                )}
                {tab.icon}
                <span className={`text-[10px] font-semibold tracking-wide ${isActive ? "text-primary" : ""}`}>
                  {tab.label}
                </span>
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

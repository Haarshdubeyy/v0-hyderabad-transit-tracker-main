"use client";

import Image from "next/image";
import Link from "next/link";

/** Full Unsplash photo path including `photo-…` id (Unsplash License). */
function unsplashPhoto(photoId: string) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=85`;
}

const placesToVisit = [
  {
    name: "Charminar",
    description: "Hyderabad’s 1591 landmark — four minarets, mosque, and the heart of the Old City.",
    image: unsplashPhoto("photo-1741545979534-02f59c742730"),
  },
  {
    name: "Golconda Fort",
    description: "Massive medieval fort, clapping acoustics at the Fateh Darwaza, and views over the city.",
    image: unsplashPhoto("photo-1771842866463-1e3beac94ae8"),
  },
  {
    name: "Hussain Sagar",
    description: "Heart-shaped lake, the Buddha statue on Rock of Gibraltar, and Tank Bund promenades.",
    image: unsplashPhoto("photo-1712422813106-dfb845a8a7ed"),
  },
  {
    name: "Chowmahalla Palace",
    description: "Nizam ceremonial palace — courtyards, Khilwat clock tower, and grand durbar halls.",
    image: unsplashPhoto("photo-1695717801492-43ee8edd5d17"),
  },
  {
    name: "Qutb Shahi Tombs",
    description: "Seven royal tombs in Persian and Indian styles — a UNESCO serial nomination heritage park.",
    image: unsplashPhoto("photo-1662925355487-427b5de02731"),
  },
  {
    name: "Laad Bazaar",
    description: "Narrow lanes beside Charminar — lac bangles, pearls, and Old City street life.",
    image: unsplashPhoto("photo-1612972099619-9b328dee5803"),
  },
  {
    name: "Mecca Masjid",
    description: "One of India’s largest mosques — granite courtyard and arches steps from Charminar.",
    image: unsplashPhoto("photo-1671347345288-c5b861282195"),
  },
  {
    name: "Salar Jung Museum",
    description: "World-class collections — Veiled Rebecca, jade daggers, and European & Indian masterpieces.",
    image: unsplashPhoto("photo-1582555172866-f73bb12a2ab3"),
  },
  {
    name: "Ramoji Film City",
    description: "Integrated film studio and tourist park — sets, gardens, and live entertainment.",
    image: unsplashPhoto("photo-1598610339755-6e4e24737a27"),
  },
  {
    name: "Nehru Zoological Park",
    description: "Hyderabad’s major zoo — safari, lion & tiger enclosures, and family outings.",
    image: unsplashPhoto("photo-1685376292730-5dd1ff72500e"),
  },
  {
    name: "Shilparamam",
    description: "Arts & crafts village in HITEC — pottery, handlooms, and weekend cultural events.",
    image: unsplashPhoto("photo-1698308711573-3df9d3313adb"),
  },
  {
    name: "Durgam Cheruvu",
    description: "Secret lake, cable-stayed bridge, and glittering skyline after dark.",
    image: unsplashPhoto("photo-1601619933635-023753974a65"),
  },
  {
    name: "Hyderabad Metro",
    description: "Three lines across the city — fast links from Raidurg to Nagole and beyond.",
    image: unsplashPhoto("photo-1649699745028-3d472babd031"),
  },
  {
    name: "Irram Manzil",
    description: "Nizam-era palace precinct in Punjagutta — ornate balconies and heritage restoration.",
    image: unsplashPhoto("photo-1774000556772-8b1f27636ef9"),
  },
  {
    name: "HITEC City & Cyberabad",
    description: "Glass towers, tech campuses, and rooftop views of modern Hyderabad.",
    image: unsplashPhoto("photo-1624209358861-4b0e0cf90692"),
  },
  {
    name: "Old City heritage streets",
    description: "Nizam-era domes, markets, and rooftops — explore the lanes around Charminar.",
    image: unsplashPhoto("photo-1538580879380-d83616451a7e"),
  },
  {
    name: "Charminar & markets (aerial)",
    description: "Bird’s-eye view of the Old City hub — crowds, traffic, and the monument at the centre.",
    image: unsplashPhoto("photo-1504244648668-89000185ea9b"),
  },
];

const stats = [
  { value: "3,800+", label: "Daily TSRTC Buses", color: "#0891b2" },
  { value: "69.2 km", label: "Metro Network", color: "#dc2626" },
  { value: "3", label: "Metro Lines", color: "#7c3aed" },
  { value: "57", label: "Metro Stations", color: "#0066FF" },
];

export default function LandingPage() {
  return (
    <div className="bg-background flex flex-col">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center px-6 py-20 overflow-hidden bg-card">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-8">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Live Transit Data
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-foreground tracking-tight leading-[1.1] text-balance">
            Hyderabad
            <br />
            <span className="text-primary">Smart Transit</span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed text-pretty">
            Real-time tracking of TSRTC Buses, Hyderabad Metro, and MMTS Trains.
            Plan routes, check ETAs, and explore the city.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/tracker"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-color-primary text-base"
            >
              Open Live Map
              <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link
              href="/tracker?tab=route"
              className="inline-flex items-center gap-2 px-8 py-4 bg-muted text-foreground font-bold rounded-2xl hover:bg-muted/80 transition-all border border-border text-base"
            >
              Plan a Route
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center p-5 rounded-2xl bg-background border border-border shadow-sm"
              >
                <span className="text-3xl font-black" style={{ color: stat.color }}>{stat.value}</span>
                <span className="text-xs text-muted-foreground font-medium mt-2 text-center">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Places to visit */}
      <section className="px-6 py-16 bg-background border-t border-border" id="places-to-visit">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4 max-w-2xl mx-auto">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">
              City of Pearls
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground text-balance">
              Places to visit
            </h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Famous heritage, lakes, museums, and modern Hyderabad — ideal to pair with a metro or bus ride across the city.
            </p>
          </div>

          <p className="text-center text-xs text-muted-foreground mb-10">
            Photos from{" "}
            <a
              href="https://unsplash.com"
              className="text-primary font-medium hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Unsplash
            </a>{" "}
            contributors (Unsplash License).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {placesToVisit.map((place) => (
              <article
                key={place.name}
                className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-border shadow-bold bg-card"
              >
                <Image
                  src={place.image}
                  alt={place.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="font-bold text-card text-base leading-snug">{place.name}</h3>
                  <p className="text-xs text-card/75 mt-1.5 leading-relaxed line-clamp-3">{place.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 bg-card border-t border-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">
              Features
            </p>
            <h2 className="text-3xl font-black text-foreground">
              Everything You Need
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FeatureCard
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              }
              title="Live Tracking"
              description="Vehicle positions updated every 25 seconds across all transit modes."
              color="#dc2626"
            />
            <FeatureCard
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
                </svg>
              }
              title="Route Planner"
              description="Type any two places in Hyderabad to get distance, ETA and turn-by-turn steps."
              color="#7c3aed"
            />
            <FeatureCard
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                </svg>
              }
              title="All Transit Modes"
              description="Metro, MMTS trains, Express trains, and TSRTC buses — all in one place."
              color="#0891b2"
            />
          </div>
        </div>
      </section>

      <footer className="px-6 py-8 bg-background border-t border-border mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Data is simulated for demo purposes. Not for navigation use.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-primary" style={{ boxShadow: "0 0 6px var(--primary)" }} />
            Built with Next.js + Leaflet + OSRM
          </div>
        </div>
      </footer>

    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl bg-background border border-border shadow-sm hover:shadow-bold transition-shadow">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
        style={{ background: color, boxShadow: `0 4px 16px ${color}40` }}
      >
        {icon}
      </div>
      <h3 className="font-bold text-foreground text-lg">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

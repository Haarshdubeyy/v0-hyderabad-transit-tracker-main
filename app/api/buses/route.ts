import { NextResponse } from "next/server";

// TSRTC Bus Routes in Hyderabad (GTFS-like structure)
const busRoutes = [
  {
    id: "bus-5",
    routeNo: "5",
    name: "Secunderabad ↔ Charminar",
    color: "#f5c800",
    stops: [
      { id: "sc", name: "Secunderabad Bus Stand", lat: 17.4383, lng: 78.4989 },
      { id: "bgm", name: "Begumpet", lat: 17.4431, lng: 78.4617 },
      { id: "ampt", name: "Ameerpet", lat: 17.4368, lng: 78.4483 },
      { id: "hyd", name: "Hyderabad GPO", lat: 17.4113, lng: 78.4660 },
      { id: "nmp", name: "Nampally", lat: 17.3957, lng: 78.4706 },
      { id: "mgs", name: "MG Bus Station", lat: 17.3808, lng: 78.4819 },
      { id: "chm", name: "Charminar", lat: 17.3616, lng: 78.4747 },
    ],
  },
  {
    id: "bus-10H",
    routeNo: "10H",
    name: "HITECH City ↔ Charminar",
    color: "#ea580c",
    stops: [
      { id: "htc", name: "HITECH City", lat: 17.4473, lng: 78.3813 },
      { id: "mdp", name: "Madhapur", lat: 17.4398, lng: 78.3910 },
      { id: "jub", name: "Jubilee Hills", lat: 17.4249, lng: 78.4079 },
      { id: "pjg", name: "Punjagutta", lat: 17.4288, lng: 78.4493 },
      { id: "ampt2", name: "Ameerpet", lat: 17.4368, lng: 78.4483 },
      { id: "khtb", name: "Khairatabad", lat: 17.4169, lng: 78.4575 },
      { id: "assm", name: "Assembly", lat: 17.4038, lng: 78.4656 },
      { id: "nmp2", name: "Nampally", lat: 17.3957, lng: 78.4706 },
      { id: "chm2", name: "Charminar", lat: 17.3616, lng: 78.4747 },
    ],
  },
  {
    id: "bus-49S",
    routeNo: "49S",
    name: "Dilsukhnagar ↔ Uppal",
    color: "#16a34a",
    stops: [
      { id: "dlsh", name: "Dilsukhnagar", lat: 17.3697, lng: 78.5261 },
      { id: "lgd", name: "LB Nagar", lat: 17.3449, lng: 78.5488 },
      { id: "mpp", name: "Meerpet", lat: 17.3361, lng: 78.5554 },
      { id: "uppl", name: "Uppal", lat: 17.3982, lng: 78.5591 },
    ],
  },
  {
    id: "bus-216K",
    routeNo: "216K",
    name: "Kondapur ↔ Secunderabad",
    color: "#7c3aed",
    stops: [
      { id: "kndp", name: "Kondapur", lat: 17.4786, lng: 78.3583 },
      { id: "gchb", name: "Gachibowli", lat: 17.4314, lng: 78.3500 },
      { id: "tole", name: "Tolichowki", lat: 17.4088, lng: 78.4108 },
      { id: "msr", name: "Masab Tank", lat: 17.4130, lng: 78.4430 },
      { id: "sml", name: "Somajiguda", lat: 17.4264, lng: 78.4475 },
      { id: "ampt3", name: "Ameerpet", lat: 17.4368, lng: 78.4483 },
      { id: "rsd", name: "Rasoolpura", lat: 17.4399, lng: 78.4577 },
      { id: "scbd", name: "Secunderabad", lat: 17.4383, lng: 78.4989 },
    ],
  },
  {
    id: "bus-127",
    routeNo: "127",
    name: "Airport ↔ Mehdipatnam",
    color: "#0891b2",
    stops: [
      { id: "rgi", name: "Rajiv Gandhi Airport", lat: 17.2403, lng: 78.4294 },
      { id: "shd", name: "Shamshabad", lat: 17.2536, lng: 78.4319 },
      { id: "kpd", name: "Kothapet", lat: 17.3487, lng: 78.5021 },
      { id: "mhp", name: "Mehdipatnam", lat: 17.3950, lng: 78.4378 },
    ],
  },
];

function getBusPositions() {
  const now = Date.now();

  const positions = [];

  for (const route of busRoutes) {
    const stopCount = route.stops.length;
    const segmentDuration = 300000; // 5 min per stop
    const totalCycle = stopCount * segmentDuration;

    // Multiple buses per route
    const busCount = 2;

    for (let b = 0; b < busCount; b++) {
      const offset = (totalCycle / busCount) * b + route.id.charCodeAt(route.id.length - 1) * 50000;
      const elapsed = (now + offset) % totalCycle;
      const segmentIndex = Math.floor(elapsed / segmentDuration);
      const progress = (elapsed % segmentDuration) / segmentDuration;

      const fromIdx = segmentIndex % stopCount;
      const toIdx = (segmentIndex + 1) % stopCount;
      const from = route.stops[fromIdx];
      const to = route.stops[toIdx];

      // Small random jitter for realism
      const jitterLat = (Math.random() - 0.5) * 0.0005;
      const jitterLng = (Math.random() - 0.5) * 0.0005;

      positions.push({
        id: `${route.id}-bus-${b + 1}`,
        routeId: route.id,
        routeNo: route.routeNo,
        routeName: route.name,
        color: route.color,
        currentLat: from.lat + (to.lat - from.lat) * progress + jitterLat,
        currentLng: from.lng + (to.lng - from.lng) * progress + jitterLng,
        fromStop: from.name,
        toStop: to.name,
        nextStop: to.name,
        progress: Math.round(progress * 100),
        eta: `${Math.floor((1 - progress) * 5)} min`,
        delay: Math.random() > 0.75 ? `+${Math.floor(Math.random() * 8) + 2} min` : "On Time",
        speed: `${Math.floor(20 + Math.random() * 30)} km/h`,
        passengers: Math.floor(10 + Math.random() * 40),
        capacity: 50,
        status: progress < 0.05 ? "At Stop" : progress > 0.95 ? "Approaching Stop" : "En Route",
      });
    }
  }

  return positions;
}

export async function GET() {
  try {
    const positions = getBusPositions();

    return NextResponse.json({
      success: true,
      timestamp: Date.now(),
      routes: busRoutes,
      buses: positions,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch bus data" }, { status: 500 });
  }
}

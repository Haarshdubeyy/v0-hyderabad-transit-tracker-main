import { NextResponse } from "next/server";

// MMTS (Multi Modal Transport System) routes in Hyderabad
const mmtsRoutes = [
  {
    id: "mmts-1",
    name: "Secunderabad–Lingampalli",
    color: "#1a56db",
    stops: [
      { id: "sc", name: "Secunderabad", lat: 17.4383, lng: 78.4989 },
      { id: "bc", name: "Begumpet", lat: 17.4431, lng: 78.4617 },
      { id: "sn", name: "Sanjeeva Reddy Nagar", lat: 17.4479, lng: 78.4344 },
      { id: "hmt", name: "HMT Nagar", lat: 17.4534, lng: 78.4136 },
      { id: "bg", name: "Balanagar", lat: 17.4604, lng: 78.3989 },
      { id: "bp", name: "Bharat Nagar", lat: 17.4618, lng: 78.3881 },
      { id: "lp", name: "Lingampalli", lat: 17.4875, lng: 78.3281 },
    ],
  },
  {
    id: "mmts-2",
    name: "Secunderabad–Falaknuma",
    color: "#7c3aed",
    stops: [
      { id: "sc2", name: "Secunderabad", lat: 17.4383, lng: 78.4989 },
      { id: "km", name: "Kachiguda", lat: 17.4006, lng: 78.4858 },
      { id: "nl", name: "Nampally", lat: 17.3957, lng: 78.4706 },
      { id: "hs", name: "Hyderabad Deccan", lat: 17.3926, lng: 78.4616 },
      { id: "mvk", name: "Malakpet", lat: 17.3743, lng: 78.4844 },
      { id: "fg", name: "Falaknuma", lat: 17.3297, lng: 78.4772 },
    ],
  },
  {
    id: "mmts-3",
    name: "Lingampalli–Hitech City",
    color: "#0891b2",
    stops: [
      { id: "lp2", name: "Lingampalli", lat: 17.4875, lng: 78.3281 },
      { id: "rc", name: "Ramachandrapuram", lat: 17.4853, lng: 78.3419 },
      { id: "kk", name: "Kondapur", lat: 17.4786, lng: 78.3583 },
      { id: "ht", name: "Hitech City", lat: 17.4473, lng: 78.3813 },
      { id: "ma", name: "Madhapur", lat: 17.4398, lng: 78.3910 },
      { id: "gf", name: "Gachibowli", lat: 17.4314, lng: 78.3500 },
    ],
  },
];

// Intercity / express trains passing through Hyderabad
const expresTrains = [
  {
    id: "exp-1",
    name: "Charminar Express",
    number: "12759",
    from: "Chennai Central",
    to: "Hazrat Nizamuddin",
    color: "#dc2626",
    route: [
      { name: "Chennai Central", lat: 13.0827, lng: 80.2707 },
      { name: "Katpadi Jn", lat: 12.9263, lng: 79.1340 },
      { name: "Renigunta Jn", lat: 13.6527, lng: 79.5092 },
      { name: "Tirupati", lat: 13.6288, lng: 79.4192 },
      { name: "Nellore", lat: 14.4426, lng: 79.9865 },
      { name: "Ongole", lat: 15.5057, lng: 80.0499 },
      { name: "Vijayawada", lat: 16.5062, lng: 80.6480 },
      { name: "Khammam", lat: 17.2473, lng: 80.1514 },
      { name: "Hyderabad Deccan", lat: 17.3926, lng: 78.4616 },
      { name: "Secunderabad", lat: 17.4383, lng: 78.4989 },
      { name: "Warangal", lat: 17.9784, lng: 79.5998 },
      { name: "Kazipet Jn", lat: 17.9632, lng: 79.5144 },
      { name: "Kothagudem", lat: 17.5480, lng: 80.6196 },
      { name: "Nagpur", lat: 21.1458, lng: 79.0882 },
      { name: "Bhopal", lat: 23.2599, lng: 77.4126 },
      { name: "Hazrat Nizamuddin", lat: 28.5676, lng: 77.2507 },
    ],
  },
  {
    id: "exp-2",
    name: "Godavari Express",
    number: "12727",
    from: "Visakhapatnam",
    to: "Hyderabad Deccan",
    color: "#16a34a",
    route: [
      { name: "Visakhapatnam", lat: 17.6868, lng: 83.2185 },
      { name: "Rajahmundry", lat: 17.0005, lng: 81.8040 },
      { name: "Eluru", lat: 16.7147, lng: 81.0988 },
      { name: "Vijayawada", lat: 16.5062, lng: 80.6480 },
      { name: "Guntur", lat: 16.3008, lng: 80.4428 },
      { name: "Miryalaguda", lat: 16.8700, lng: 79.5600 },
      { name: "Nalgonda", lat: 17.0567, lng: 79.2670 },
      { name: "Hyderabad Deccan", lat: 17.3926, lng: 78.4616 },
    ],
  },
  {
    id: "exp-3",
    name: "Hussainsagar Express",
    number: "17031",
    from: "Hyderabad Deccan",
    to: "Mumbai CST",
    color: "#d97706",
    route: [
      { name: "Hyderabad Deccan", lat: 17.3926, lng: 78.4616 },
      { name: "Tandur", lat: 17.2510, lng: 77.5847 },
      { name: "Gulbarga", lat: 17.3297, lng: 76.8343 },
      { name: "Solapur", lat: 17.6853, lng: 75.9064 },
      { name: "Pune", lat: 18.5204, lng: 73.8567 },
      { name: "Mumbai CST", lat: 18.9398, lng: 72.8354 },
    ],
  },
];

function getTrainPositions() {
  const now = Date.now();

  const mmtsPositions = mmtsRoutes.map((route) => {
    const stopCount = route.stops.length;
    const segmentDuration = 240000; // 4 min per segment
    const totalCycle = stopCount * segmentDuration;
    // Stagger trains by route id hash
    const offset = route.id.charCodeAt(route.id.length - 1) * 30000;
    const elapsed = (now + offset) % totalCycle;
    const segmentIndex = Math.floor(elapsed / segmentDuration);
    const progress = (elapsed % segmentDuration) / segmentDuration;

    const fromIdx = segmentIndex % stopCount;
    const toIdx = (segmentIndex + 1) % stopCount;
    const from = route.stops[fromIdx];
    const to = route.stops[toIdx];

    return {
      id: route.id,
      type: "mmts" as const,
      name: route.name,
      color: route.color,
      currentLat: from.lat + (to.lat - from.lat) * progress,
      currentLng: from.lng + (to.lng - from.lng) * progress,
      fromStation: from.name,
      toStation: to.name,
      progress: Math.round(progress * 100),
      delay: Math.random() > 0.8 ? `+${Math.floor(Math.random() * 10) + 1} min` : "On Time",
      speed: `${Math.floor(70 + Math.random() * 30)} km/h`,
      passengers: Math.floor(200 + Math.random() * 400),
      status: progress < 0.05 ? "Departing" : progress > 0.95 ? "Arriving" : "In Transit",
    };
  });

  const expressPositions = expresTrains.map((train) => {
    const stopCount = train.route.length;
    const segmentDuration = 3600000; // 1 hour per segment for express trains
    const totalCycle = stopCount * segmentDuration;
    const offset = parseInt(train.number) * 100000;
    const elapsed = (now + offset) % totalCycle;
    const segmentIndex = Math.floor(elapsed / segmentDuration);
    const progress = (elapsed % segmentDuration) / segmentDuration;

    const fromIdx = segmentIndex % stopCount;
    const toIdx = (segmentIndex + 1) % stopCount;
    const from = train.route[fromIdx];
    const to = train.route[toIdx];

    return {
      id: train.id,
      type: "express" as const,
      name: `${train.number} ${train.name}`,
      color: train.color,
      currentLat: from.lat + (to.lat - from.lat) * progress,
      currentLng: from.lng + (to.lng - from.lng) * progress,
      fromStation: from.name,
      toStation: to.name,
      progress: Math.round(progress * 100),
      delay: Math.random() > 0.7 ? `+${Math.floor(Math.random() * 30) + 5} min` : "On Time",
      speed: `${Math.floor(90 + Math.random() * 50)} km/h`,
      passengers: Math.floor(400 + Math.random() * 600),
      status: progress < 0.02 ? "Departing" : progress > 0.98 ? "Arriving" : "In Transit",
    };
  });

  return { mmts: mmtsPositions, express: expressPositions };
}

export async function GET() {
  try {
    const positions = getTrainPositions();

    return NextResponse.json({
      success: true,
      timestamp: Date.now(),
      routes: mmtsRoutes,
      trains: positions,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch train data" }, { status: 500 });
  }
}

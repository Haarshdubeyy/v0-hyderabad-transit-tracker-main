import { NextResponse } from "next/server";

// Hyderabad Metro Rail - 3 Lines with real station coordinates
const metroLines = {
  red: {
    id: "red",
    name: "Red Line",
    color: "#e63329",
    stations: [
      { id: "mjm", name: "Miyapur", lat: 17.4963, lng: 78.3517 },
      { id: "jnr", name: "JNTU College", lat: 17.4939, lng: 78.3598 },
      { id: "kphb", name: "KPHB Colony", lat: 17.4911, lng: 78.3726 },
      { id: "kpbc", name: "Kukatpally", lat: 17.4852, lng: 78.3944 },
      { id: "bwp", name: "Balanagar", lat: 17.4779, lng: 78.4083 },
      { id: "moh", name: "Moosapet", lat: 17.4679, lng: 78.4244 },
      { id: "bhv", name: "Bharat Nagar", lat: 17.4589, lng: 78.4369 },
      { id: "erk", name: "Erragadda", lat: 17.4511, lng: 78.4419 },
      { id: "esr", name: "ESI Hospital", lat: 17.4447, lng: 78.4494 },
      { id: "srn", name: "SR Nagar", lat: 17.4414, lng: 78.4558 },
      { id: "asm", name: "Ameerpet", lat: 17.4368, lng: 78.4483 },
      { id: "pnjg", name: "Punjagutta", lat: 17.4288, lng: 78.4493 },
      { id: "irm", name: "Irrum Manzil", lat: 17.4218, lng: 78.4519 },
      { id: "khtm", name: "Khairatabad", lat: 17.4169, lng: 78.4575 },
      { id: "lcb", name: "Lakdikapul", lat: 17.4105, lng: 78.4619 },
      { id: "asb", name: "Assembly", lat: 17.4038, lng: 78.4656 },
      { id: "nkl", name: "Nampally", lat: 17.3979, lng: 78.4706 },
      { id: "gng", name: "Gandhi Bhavan", lat: 17.3928, lng: 78.4745 },
      { id: "osm", name: "Osmania Medical", lat: 17.3869, lng: 78.4781 },
      { id: "mgs", name: "MG Bus Station", lat: 17.3808, lng: 78.4819 },
      { id: "malak", name: "Malakpet", lat: 17.3740, lng: 78.4861 },
      { id: "nwm", name: "New Market", lat: 17.3672, lng: 78.4897 },
      { id: "mush", name: "Musheerabad", lat: 17.3616, lng: 78.4936 },
      { id: "rlw", name: "RTC X Roads", lat: 17.3557, lng: 78.4978 },
      { id: "chkd", name: "Chaitanyapuri", lat: 17.3489, lng: 78.5011 },
      { id: "dlsh", name: "Dilsukhnagar", lat: 17.3697, lng: 78.5261 },
      { id: "nag", name: "Nagole", lat: 17.3749, lng: 78.5587 },
    ],
  },
  blue: {
    id: "blue",
    name: "Blue Line",
    color: "#1a56db",
    stations: [
      { id: "nag2", name: "Nagole", lat: 17.3749, lng: 78.5587 },
      { id: "ups", name: "Uppal", lat: 17.3982, lng: 78.5591 },
      { id: "vct", name: "Victoria Memorial", lat: 17.4094, lng: 78.5426 },
      { id: "bmd", name: "Badhangpet", lat: 17.4191, lng: 78.5329 },
      { id: "nkm", name: "New Nallakunta", lat: 17.4287, lng: 78.5176 },
      { id: "mtt", name: "Mettuguda", lat: 17.4371, lng: 78.5119 },
      { id: "sdr", name: "Secunderabad East", lat: 17.4452, lng: 78.5011 },
      { id: "sdn", name: "Secunderabad West", lat: 17.4419, lng: 78.4921 },
      { id: "prk", name: "Paradise", lat: 17.4424, lng: 78.4833 },
      { id: "smg", name: "Sindhi Colony", lat: 17.4444, lng: 78.4742 },
      { id: "blk", name: "Bolarum", lat: 17.4522, lng: 78.4644 },
      { id: "jbs", name: "JBS Parade Ground", lat: 17.4536, lng: 78.4561 },
    ],
  },
  green: {
    id: "green",
    name: "Green Line",
    color: "#16a34a",
    stations: [
      { id: "jbs2", name: "JBS Parade Ground", lat: 17.4536, lng: 78.4561 },
      { id: "mhd", name: "Musheerabad", lat: 17.4447, lng: 78.4569 },
      { id: "rtn", name: "Rasoolpura", lat: 17.4399, lng: 78.4577 },
      { id: "prg", name: "Prakash Nagar", lat: 17.4357, lng: 78.4582 },
      { id: "begm", name: "Begumpet", lat: 17.4338, lng: 78.4583 },
      { id: "asm2", name: "Ameerpet", lat: 17.4368, lng: 78.4483 },
      { id: "shrg", name: "Shilparamam", lat: 17.4416, lng: 78.4311 },
      { id: "mdhp", name: "Madhura Nagar", lat: 17.4482, lng: 78.4163 },
      { id: "bhkl", name: "Bhel", lat: 17.4609, lng: 78.3942 },
      { id: "fmt", name: "Filmnagar", lat: 17.4501, lng: 78.3763 },
      { id: "hfc", name: "Hitech City", lat: 17.4453, lng: 78.3772 },
      { id: "rjtg", name: "Raidurg", lat: 17.4392, lng: 78.3766 },
    ],
  },
};

// Simulate train positions based on current time
function getTrainPositions() {
  const now = Date.now();
  const trains: Record<
    string,
    {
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
    }[]
  > = {};

  for (const [lineId, line] of Object.entries(metroLines)) {
    const stationCount = line.stations.length;
    // Each segment takes 3 minutes (180000ms)
    const segmentDuration = 180000;
    const totalCycle = stationCount * segmentDuration;
    // Multiple trains per line
    const trainCount = 3;

    trains[lineId] = [];

    for (let t = 0; t < trainCount; t++) {
      const offset = (totalCycle / trainCount) * t;
      const elapsed = (now + offset) % totalCycle;
      const segmentIndex = Math.floor(elapsed / segmentDuration);
      const segmentProgress = (elapsed % segmentDuration) / segmentDuration;

      const fromIdx = segmentIndex % stationCount;
      const toIdx = (segmentIndex + 1) % stationCount;

      const from = line.stations[fromIdx];
      const to = line.stations[toIdx];

      const currentLat = from.lat + (to.lat - from.lat) * segmentProgress;
      const currentLng = from.lng + (to.lng - from.lng) * segmentProgress;

      trains[lineId].push({
        id: `${lineId}-train-${t + 1}`,
        lineId,
        lineName: line.name,
        color: line.color,
        currentLat,
        currentLng,
        fromStation: from.name,
        toStation: to.name,
        progress: Math.round(segmentProgress * 100),
        speed: `${Math.floor(60 + Math.random() * 20)} km/h`,
        passengers: Math.floor(150 + Math.random() * 350),
        status: segmentProgress < 0.05 ? "Departing" : segmentProgress > 0.95 ? "Arriving" : "In Transit",
      });
    }
  }

  return trains;
}

export async function GET() {
  try {
    const trainPositions = getTrainPositions();

    return NextResponse.json({
      success: true,
      timestamp: Date.now(),
      lines: metroLines,
      trains: trainPositions,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch metro data" }, { status: 500 });
  }
}

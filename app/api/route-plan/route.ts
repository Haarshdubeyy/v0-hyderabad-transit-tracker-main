import { NextRequest, NextResponse } from "next/server";

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const OSRM_BASE = "https://router.project-osrm.org/route/v1/driving";

// Geocode a query string biased to Hyderabad, India
async function geocode(query: string) {
  const params = new URLSearchParams({
    q: `${query}, Hyderabad, India`,
    format: "json",
    addressdetails: "1",
    limit: "5",
    countrycodes: "in",
    viewbox: "78.2,17.6,78.8,17.1", // Hyderabad bounding box
    bounded: "1",
  });

  const res = await fetch(`${NOMINATIM_BASE}/search?${params}`, {
    headers: {
      "User-Agent": "HyderabadTransitTracker/1.0 (transit-tracker-demo)",
      "Accept-Language": "en",
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Nominatim error: ${res.status}`);
  }

  const data = await res.json();
  return data.map((item: {
    place_id: string;
    display_name: string;
    lat: string;
    lon: string;
    type?: string;
    address?: { road?: string; suburb?: string; city_district?: string };
  }) => ({
    id: item.place_id,
    name: item.display_name.split(",").slice(0, 2).join(", "),
    fullName: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    type: item.type,
  }));
}

// Get route between two coordinates using OSRM
async function getRoute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
) {
  const url = `${OSRM_BASE}/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson&steps=true&annotations=false`;

  const res = await fetch(url, {
    headers: { "User-Agent": "HyderabadTransitTracker/1.0" },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`OSRM error: ${res.status}`);
  }

  const data = await res.json();

  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error("No route found");
  }

  const route = data.routes[0];
  const distanceKm = route.distance / 1000;
  const durationMinutes = Math.ceil(route.duration / 60);

  // Extract step-by-step instructions
  const steps: { instruction: string; distance: string; duration: string }[] = [];
  if (route.legs?.[0]?.steps) {
    for (const step of route.legs[0].steps) {
      if (step.maneuver?.type !== "depart" || steps.length === 0) {
        const maneuverType: string = step.maneuver?.type ?? "";
        const maneuverModifier: string = step.maneuver?.modifier ?? "";
        let instruction = "";

        if (maneuverType === "depart") instruction = `Start on ${step.name || "the road"}`;
        else if (maneuverType === "arrive") instruction = `Arrive at destination`;
        else if (maneuverType === "turn")
          instruction = `Turn ${maneuverModifier} onto ${step.name || "road"}`;
        else if (maneuverType === "continue")
          instruction = `Continue on ${step.name || "road"}`;
        else if (maneuverType === "roundabout")
          instruction = `Enter roundabout, take exit ${step.maneuver?.exit ?? ""}`;
        else instruction = `${maneuverType} ${maneuverModifier} onto ${step.name || "road"}`;

        if (step.distance > 20) {
          steps.push({
            instruction,
            distance:
              step.distance >= 1000
                ? `${(step.distance / 1000).toFixed(1)} km`
                : `${Math.round(step.distance)} m`,
            duration: `${Math.ceil(step.duration / 60)} min`,
          });
        }
      }
    }
  }

  return {
    coordinates: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
    distanceKm: parseFloat(distanceKm.toFixed(2)),
    durationMinutes,
    steps: steps.slice(0, 12),
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  try {
    if (action === "autocomplete") {
      const query = searchParams.get("q") ?? "";
      if (query.trim().length < 2) {
        return NextResponse.json({ results: [] });
      }
      const results = await geocode(query);
      return NextResponse.json({ results });
    }

    if (action === "route") {
      const fromLat = parseFloat(searchParams.get("fromLat") ?? "");
      const fromLng = parseFloat(searchParams.get("fromLng") ?? "");
      const toLat = parseFloat(searchParams.get("toLat") ?? "");
      const toLng = parseFloat(searchParams.get("toLng") ?? "");

      if ([fromLat, fromLng, toLat, toLng].some(isNaN)) {
        return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
      }

      const routeData = await getRoute(fromLat, fromLng, toLat, toLng);
      return NextResponse.json({ success: true, ...routeData });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[v0] Route API error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { STORE_INFO } from "@/data/menu";

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calcRoadKm(lat: number, lng: number): number {
  const storeLat = Number(STORE_INFO.coordinates.lat);
  const storeLng = Number(STORE_INFO.coordinates.lng);
  const straightKm = haversineKm(storeLat, storeLng, lat, lng);
  return Math.max(1, Math.min(30, Number((straightKm * 1.3).toFixed(1))));
}

function extractCoordsFromText(
  input: string
): { lat: number; lng: number } | null {
  // Matches Google Maps "@2.2597,102.2389" or "q=2.2597,102.2389" or raw "2.2597, 102.2389"
  const match = input.match(/(-?\d{1,2}\.\d{4,})[,\s]+(-?\d{1,3}\.\d{4,})/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (lat < 0.8 || lat > 7.5 || lng < 99.5 || lng > 119.5) return null; // Malaysia bounds
  return { lat, lng };
}

async function searchNominatim(q: string) {
  const url =
    `https://nominatim.openstreetmap.org/search?format=jsonv2` +
    `&q=${encodeURIComponent(q)}` +
    `&countrycodes=my&viewbox=102.05,2.45,102.50,2.05&limit=5&addressdetails=1`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "ZellisCoffeeOrdering/1.0 (Melaka)",
      "Accept-Language": "en,ms",
    },
  });

  if (!res.ok) return [];
  return (await res.json()) as Array<{
    display_name: string;
    lat: string;
    lon: string;
  }>;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (query.length < 4) {
    return NextResponse.json({ results: [] });
  }

  try {
    // 1. Direct coordinates or pasted Google Maps link
    const coords = extractCoordsFromText(query);
    if (coords) {
      return NextResponse.json({
        results: [
          {
            address: `Pinned Location (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`,
            lat: String(coords.lat),
            lng: String(coords.lng),
            distanceKm: calcRoadKm(coords.lat, coords.lng),
          },
        ],
      });
    }

    // 2. Full query search
    let raw = await searchNominatim(query);

    // 3. Fallback: strip leading house/lot/unit numbers (e.g. "No. 12, Jalan..." -> "Jalan...")
    if (raw.length === 0) {
      const stripped = query
        .replace(/^(no\.?|lot|unit|block|blok|#)\s*[a-z0-9-/]+[\s,]+/i, "")
        .trim();
      if (stripped.length >= 4 && stripped !== query) {
        raw = await searchNominatim(stripped);
      }
    }

    const results = raw.map((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      return {
        address: item.display_name,
        lat: item.lat,
        lng: item.lon,
        distanceKm: calcRoadKm(lat, lng),
      };
    });

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}

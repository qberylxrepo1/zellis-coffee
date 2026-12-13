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

export async function POST(request: Request) {
  try {
    const { lat, lng } = (await request.json()) as {
      lat?: number;
      lng?: number;
    };

    if (typeof lat !== "number" || typeof lng !== "number") {
      return NextResponse.json(
        { error: "Valid lat and lng are required." },
        { status: 400 }
      );
    }

    const storeLat = Number(STORE_INFO.coordinates.lat);
    const storeLng = Number(STORE_INFO.coordinates.lng);
    // Apply 1.3x Melaka road routing factor to straight-line Haversine distance
    const straightKm = haversineKm(storeLat, storeLng, lat, lng);
    const roadKm = Math.max(1, Math.min(30, Number((straightKm * 1.3).toFixed(1))));

    let formattedAddress = `GPS (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          lat
        )}&lon=${encodeURIComponent(lng)}&addressdetails=1`,
        {
          headers: {
            "User-Agent": "ZellisCoffeeOrdering/1.0 (Melaka)",
            "Accept-Language": "en,ms",
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        const a = data?.address ?? {};
        const parts = [
          [a.house_number, a.road].filter(Boolean).join(" "),
          a.neighbourhood || a.suburb || a.residential || a.quarter,
          a.postcode,
          a.city || a.town || a.village,
          a.state,
        ].filter(Boolean);

        if (parts.length > 0) {
          formattedAddress = parts.join(", ");
        } else if (data?.display_name) {
          formattedAddress = data.display_name;
        }
      }
    } catch {
      // Fallback to raw coordinates string if reverse geocode fails
    }

    return NextResponse.json({
      address: formattedAddress,
      distanceKm: roadKm,
      lat: String(lat),
      lng: String(lng),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to resolve location." },
      { status: 400 }
    );
  }
}

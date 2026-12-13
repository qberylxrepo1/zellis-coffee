import crypto from "crypto";
import { NextResponse } from "next/server";
import { STORE_INFO } from "@/data/menu";
import {
  DeliveryProvider,
  estimateMelakaDelivery,
} from "@/lib/pricing";

interface QuoteRequest {
  provider: DeliveryProvider;
  distanceKm?: number;
  dropoffAddress?: string;
  dropoffLat?: string;
  dropoffLng?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuoteRequest;
    const provider: DeliveryProvider = body.provider ?? "lalamove_bike";
    const distanceKm = Number(body.distanceKm ?? 5);

    const apiKey = process.env.LALAMOVE_API_KEY;
    const apiSecret = process.env.LALAMOVE_API_SECRET;
    const isLalamove =
      provider === "lalamove_bike" || provider === "lalamove_car";

    // Live Lalamove v3 API when credentials & dropoff coordinates are provided
    if (
      isLalamove &&
      apiKey &&
      apiSecret &&
      body.dropoffLat &&
      body.dropoffLng &&
      body.dropoffAddress
    ) {
      const env = process.env.LALAMOVE_ENV === "production" ? "rest" : "rest.sandbox";
      const baseUrl = `https://${env}.lalamove.com`;
      const path = "/v3/quotations";
      const timestamp = Date.now().toString();

      const payload = JSON.stringify({
        data: {
          serviceType: provider === "lalamove_car" ? "CAR" : "MOTORCYCLE",
          language: "en_MY",
          stops: [
            {
              coordinates: {
                lat: STORE_INFO.coordinates.lat,
                lng: STORE_INFO.coordinates.lng,
              },
              address: STORE_INFO.address,
            },
            {
              coordinates: {
                lat: body.dropoffLat,
                lng: body.dropoffLng,
              },
              address: body.dropoffAddress,
            },
          ],
        },
      });

      const rawSignature = `${timestamp}\r\nPOST\r\n${path}\r\n\r\n${payload}`;
      const signature = crypto
        .createHmac("sha256", apiSecret)
        .update(rawSignature)
        .digest("hex");

      const res = await fetch(`${baseUrl}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `hmac ${apiKey}:${timestamp}:${signature}`,
          Market: process.env.LALAMOVE_MARKET ?? "MY",
        },
        body: payload,
      });

      if (res.ok) {
        const json = await res.json();
        const total = Number(json?.data?.priceBreakdown?.total ?? 0);
        if (total > 0) {
          return NextResponse.json({
            provider,
            label:
              provider === "lalamove_car"
                ? "Lalamove Car"
                : "Lalamove Motorcycle",
            etaMinutes: "20–35 mins",
            fee: total,
            mode: "live",
            quotationId: json?.data?.quotationId,
            note: "Live Lalamove MY quotation",
          });
        }
      }
    }

    return NextResponse.json(estimateMelakaDelivery(provider, distanceKm));
  } catch {
    return NextResponse.json(
      { error: "Failed to calculate delivery quote." },
      { status: 400 }
    );
  }
}

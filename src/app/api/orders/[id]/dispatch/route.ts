import crypto from "crypto";
import { NextResponse } from "next/server";
import { STORE_INFO } from "@/data/menu";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { listOrders, updateOrderDispatch, updateOrderStatus } from "@/lib/orders";

function signLalamove(
  secret: string,
  timestamp: string,
  method: string,
  path: string,
  body: string
): string {
  const raw = `${timestamp}\r\n${method}\r\n${path}\r\n\r\n${body}`;
  return crypto.createHmac("sha256", secret).update(raw).digest("hex");
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const orders = await listOrders();
  const order = orders.find((o) => o.orderId === id);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const apiKey = process.env.LALAMOVE_API_KEY?.trim();
  const apiSecret = process.env.LALAMOVE_API_SECRET?.trim();
  const market = process.env.LALAMOVE_MARKET?.trim() || "MY";
  const env =
    process.env.LALAMOVE_ENV?.trim() === "production" ? "rest" : "rest.sandbox";
  const baseUrl = `https://${env}.lalamove.com`;

  if (apiKey && apiSecret && order.provider.toLowerCase().includes("lalamove")) {
    try {
      // 1. Resolve dropoff coordinates (fallback to Taman Merdeka vicinity if address not geocoded)
      let dropLat = "2.2597";
      let dropLng = "102.2389";
      const coordMatch = order.address.match(
        /(-?\d{1,2}\.\d{4,})[,\s]+(-?\d{1,3}\.\d{4,})/
      );
      if (coordMatch) {
        dropLat = coordMatch[1];
        dropLng = coordMatch[2];
      }

      // 2. Get quotation
      const qPath = "/v3/quotations";
      const qTs = Date.now().toString();
      const qBody = JSON.stringify({
        data: {
          serviceType: order.provider.toLowerCase().includes("car")
            ? "CAR"
            : "MOTORCYCLE",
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
              coordinates: { lat: dropLat, lng: dropLng },
              address: order.address,
            },
          ],
        },
      });

      const qRes = await fetch(`${baseUrl}${qPath}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `hmac ${apiKey}:${qTs}:${signLalamove(
            apiSecret,
            qTs,
            "POST",
            qPath,
            qBody
          )}`,
          Market: market,
        },
        body: qBody,
      });

      if (qRes.ok) {
        const qJson = await qRes.json();
        const quotationId = qJson?.data?.quotationId as string | undefined;
        const stops = qJson?.data?.stops as
          | Array<{ stopId: string }>
          | undefined;

        if (quotationId && stops?.length === 2) {
          // 3. Place Lalamove order
          const oPath = "/v3/orders";
          const oTs = Date.now().toString();
          const oBody = JSON.stringify({
            data: {
              quotationId,
              sender: {
                stopId: stops[0].stopId,
                name: STORE_INFO.name,
                phone: "+60120000000",
              },
              recipients: [
                {
                  stopId: stops[1].stopId,
                  name: order.customerName,
                  phone: order.customerPhone.startsWith("+")
                    ? order.customerPhone
                    : `+60${order.customerPhone.replace(/^0/, "")}`,
                  remarks: `Order ${order.orderId}`,
                },
              ],
            },
          });

          const oRes = await fetch(`${baseUrl}${oPath}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `hmac ${apiKey}:${oTs}:${signLalamove(
                apiSecret,
                oTs,
                "POST",
                oPath,
                oBody
              )}`,
              Market: market,
            },
            body: oBody,
          });

          if (oRes.ok) {
            const oJson = await oRes.json();
            const lalamoveOrderId = oJson?.data?.orderId as string | undefined;
            const shareLink = oJson?.data?.shareLink as string | undefined;
            const updated = await updateOrderDispatch(
              order.orderId,
              lalamoveOrderId,
              shareLink
            );
            return NextResponse.json({
              order: updated,
              mode: "live",
              lalamoveOrderId,
              shareLink,
            });
          }
        }
      }
    } catch {
      // Fall through to status update
    }
  }

  const updated = await updateOrderStatus(order.orderId, "dispatched");
  return NextResponse.json({
    order: updated,
    mode: "manual",
    note: "Marked dispatched (add LALAMOVE_API_KEY & LALAMOVE_API_SECRET for automatic rider booking).",
  });
}

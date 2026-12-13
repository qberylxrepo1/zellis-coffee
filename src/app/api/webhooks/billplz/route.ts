import crypto from "crypto";
import { NextResponse } from "next/server";
import { updateOrderStatus } from "@/lib/orders";

/**
 * Verifies Billplz X-Signature callback and updates order status in Supabase.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const params = new URLSearchParams(rawBody);
    const xSignatureKey = process.env.BILLPLZ_X_SIGNATURE_KEY;

    if (xSignatureKey) {
      const providedSignature = params.get("x_signature") ?? "";
      const pairs: string[] = [];

      params.forEach((value, key) => {
        if (key !== "x_signature") {
          pairs.push(`${key}${value}`);
        }
      });

      pairs.sort((a, b) => a.localeCompare(b));
      const sourceString = pairs.join("|");
      const computed = crypto
        .createHmac("sha256", xSignatureKey)
        .update(sourceString)
        .digest("hex");

      if (computed !== providedSignature) {
        return NextResponse.json(
          { error: "Invalid Billplz x_signature" },
          { status: 401 }
        );
      }
    }

    const paid = params.get("paid") === "true";
    const billId = params.get("id");
    const orderId = params.get("reference_1");

    if (paid && orderId) {
      await updateOrderStatus(orderId, "paid");
    }

    return NextResponse.json({ received: true, billId, orderId, paid });
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook payload" },
      { status: 400 }
    );
  }
}

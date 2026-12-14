import { NextResponse } from "next/server";
import { sendTelegramOrderAlert } from "@/lib/notify";
import { addOrder } from "@/lib/orders";
import { getStoreSettings } from "@/lib/store-settings";

interface CheckoutItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

interface CheckoutRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  provider: string;
  deliveryFee: number;
  items: CheckoutItem[];
}

export async function POST(request: Request) {
  try {
    const store = await getStoreSettings();
    if (!store.isOpen) {
      return NextResponse.json({ error: store.closedMessage }, { status: 403 });
    }

    const body = (await request.json()) as CheckoutRequest;

    if (!body.customerName || !body.customerPhone || !body.items?.length) {
      return NextResponse.json(
        { error: "Customer name, phone, and at least one item are required." },
        { status: 400 }
      );
    }

    const subtotal = body.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const deliveryFee = Number(body.deliveryFee ?? 0);
    const totalMYR = Number((subtotal + deliveryFee).toFixed(2));
    const amountSen = Math.round(totalMYR * 100);
    const orderId = `ZC-${Date.now().toString().slice(-6)}`;

    const apiKey = process.env.BILLPLZ_API_KEY;
    const collectionId = process.env.BILLPLZ_COLLECTION_ID;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    if (apiKey && collectionId) {
      const baseUrl =
        process.env.BILLPLZ_ENV === "production"
          ? "https://www.billplz.com/api/v3"
          : "https://www.billplz-sandbox.com/api/v3";

      const auth = Buffer.from(`${apiKey}:`).toString("base64");
      const form = new URLSearchParams({
        collection_id: collectionId,
        email: body.customerEmail || "customer@zelliscoffee.my",
        mobile: body.customerPhone,
        name: body.customerName,
        amount: String(amountSen),
        callback_url: `${siteUrl}/api/webhooks/billplz`,
        redirect_url: `${siteUrl}/order/success?orderId=${encodeURIComponent(orderId)}&total=${totalMYR.toFixed(2)}&mode=billplz`,
        description: `Zellis Coffee Order ${orderId} (${body.items.length} items)`,
        reference_1_label: "Order ID",
        reference_1: orderId,
      });

      const res = await fetch(`${baseUrl}/bills`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { error: `Billplz error: ${errText}` },
          { status: 502 }
        );
      }

      const bill = await res.json();
      await addOrder({
        orderId,
        createdAt: new Date().toISOString(),
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerEmail: body.customerEmail,
        address: body.address,
        provider: body.provider,
        deliveryFee,
        subtotal: Number(subtotal.toFixed(2)),
        totalMYR,
        paymentMode: "billplz",
        status: "pending_payment",
        items: body.items,
      });

      return NextResponse.json({
        orderId,
        totalMYR,
        paymentUrl: bill.url,
        mode: "billplz",
      });
    }

    const savedOrder = await addOrder({
      orderId,
      createdAt: new Date().toISOString(),
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail,
      address: body.address,
      provider: body.provider,
      deliveryFee,
      subtotal: Number(subtotal.toFixed(2)),
      totalMYR,
      paymentMode: "sandbox",
      status: "paid",
      items: body.items,
    });
    await sendTelegramOrderAlert(savedOrder);

    // Local sandbox simulation when Billplz keys are not yet configured
    const summary = encodeURIComponent(
      body.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")
    );
    return NextResponse.json({
      orderId,
      totalMYR,
      paymentUrl: `/order/success?orderId=${encodeURIComponent(
        orderId
      )}&total=${totalMYR.toFixed(2)}&provider=${encodeURIComponent(
        body.provider
      )}&items=${summary}&mode=sandbox`,
      mode: "sandbox",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create checkout session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

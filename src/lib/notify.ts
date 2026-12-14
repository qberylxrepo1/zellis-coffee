import type { StoredOrder } from "@/lib/orders";
import { formatRM } from "@/lib/pricing";

export async function sendTelegramOrderAlert(order: StoredOrder): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const itemsText = order.items
    .map(
      (i) =>
        `• ${i.quantity}x ${i.name}${i.notes ? ` (${i.notes})` : ""} — ${formatRM(
          i.price * i.quantity
        )}`
    )
    .join("\n");

  const text =
    `☕ *NEW ORDER ${order.orderId}*\n` +
    `Status: ${order.status.toUpperCase()} (${order.paymentMode})\n` +
    `Customer: ${order.customerName} (${order.customerPhone})\n` +
    `Delivery: ${order.provider}\n` +
    `Address: ${order.address}\n\n` +
    `*Items:*\n${itemsText}\n\n` +
    `*Total:* ${formatRM(order.totalMYR)}`;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
      }),
    });
  } catch {
    // Non-blocking notification
  }
}

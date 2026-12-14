import fs from "fs/promises";
import path from "path";
import { getSupabaseClient } from "@/lib/supabase";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "preparing"
  | "dispatched"
  | "completed";

export interface StoredOrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface StoredOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: string;
  provider: string;
  deliveryFee: number;
  subtotal: number;
  totalMYR: number;
  paymentMode: "billplz" | "sandbox";
  status: OrderStatus;
  items: StoredOrderItem[];
  lalamoveOrderId?: string;
  lalamoveShareLink?: string;
}

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");

async function ensureLocalStore(): Promise<StoredOrder[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    return JSON.parse(raw) as StoredOrder[];
  } catch {
    return [];
  }
}

export async function listOrders(): Promise<StoredOrder[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data.map((row) => ({
        orderId: row.order_id,
        createdAt: row.created_at,
        customerName: row.customer_name,
        customerPhone: row.customer_phone,
        customerEmail: row.customer_email ?? undefined,
        address: row.address,
        provider: row.provider,
        deliveryFee: Number(row.delivery_fee),
        subtotal: Number(row.subtotal),
        totalMYR: Number(row.total_myr),
        paymentMode: row.payment_mode as "billplz" | "sandbox",
        status: row.status as OrderStatus,
        items: (row.items ?? []) as StoredOrderItem[],
      }));
    }
  }

  const orders = await ensureLocalStore();
  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function addOrder(order: StoredOrder): Promise<StoredOrder> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("orders").insert({
      order_id: order.orderId,
      created_at: order.createdAt,
      customer_name: order.customerName,
      customer_phone: order.customerPhone,
      customer_email: order.customerEmail ?? null,
      address: order.address,
      provider: order.provider,
      delivery_fee: order.deliveryFee,
      subtotal: order.subtotal,
      total_myr: order.totalMYR,
      payment_mode: order.paymentMode,
      status: order.status,
      items: order.items,
    });
    if (!error) return order;
    if (process.env.VERCEL) {
      throw new Error(`Supabase insert failed: ${error.message}`);
    }
  }

  const orders = await ensureLocalStore();
  orders.unshift(order);
  await fs.mkdir(path.dirname(ORDERS_FILE), { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  return order;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<StoredOrder | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("order_id", orderId)
      .select("*")
      .single();

    if (!error && data) {
      return {
        orderId: data.order_id,
        createdAt: data.created_at,
        customerName: data.customer_name,
        customerPhone: data.customer_phone,
        customerEmail: data.customer_email ?? undefined,
        address: data.address,
        provider: data.provider,
        deliveryFee: Number(data.delivery_fee),
        subtotal: Number(data.subtotal),
        totalMYR: Number(data.total_myr),
        paymentMode: data.payment_mode as "billplz" | "sandbox",
        status: data.status as OrderStatus,
        items: (data.items ?? []) as StoredOrderItem[],
        lalamoveOrderId: data.lalamove_order_id ?? undefined,
        lalamoveShareLink: data.lalamove_share_link ?? undefined,
      };
    }
  }

  const orders = await ensureLocalStore();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], status };
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  return orders[idx];
}

export async function updateOrderDispatch(
  orderId: string,
  lalamoveOrderId?: string,
  lalamoveShareLink?: string
): Promise<StoredOrder | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update({
        status: "dispatched",
        lalamove_order_id: lalamoveOrderId ?? null,
        lalamove_share_link: lalamoveShareLink ?? null,
      })
      .eq("order_id", orderId)
      .select("*")
      .single();

    if (!error && data) {
      return {
        orderId: data.order_id,
        createdAt: data.created_at,
        customerName: data.customer_name,
        customerPhone: data.customer_phone,
        customerEmail: data.customer_email ?? undefined,
        address: data.address,
        provider: data.provider,
        deliveryFee: Number(data.delivery_fee),
        subtotal: Number(data.subtotal),
        totalMYR: Number(data.total_myr),
        paymentMode: data.payment_mode as "billplz" | "sandbox",
        status: data.status as OrderStatus,
        items: (data.items ?? []) as StoredOrderItem[],
        lalamoveOrderId: data.lalamove_order_id ?? undefined,
        lalamoveShareLink: data.lalamove_share_link ?? undefined,
      };
    }
  }

  const orders = await ensureLocalStore();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx === -1) return null;
  orders[idx] = {
    ...orders[idx],
    status: "dispatched",
    lalamoveOrderId,
    lalamoveShareLink,
  };
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  return orders[idx];
}

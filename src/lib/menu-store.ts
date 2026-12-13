import fs from "fs/promises";
import path from "path";
import { MENU_ITEMS, MenuItem } from "@/data/menu";
import { getSupabaseClient } from "@/lib/supabase";

export interface ManagedMenuItem extends MenuItem {
  available?: boolean;
}

const MENU_FILE = path.join(process.cwd(), "data", "menu.json");

async function ensureLocalMenuStore(): Promise<ManagedMenuItem[]> {
  try {
    const raw = await fs.readFile(MENU_FILE, "utf-8");
    const parsed = JSON.parse(raw) as ManagedMenuItem[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Seed from static GrabFood menu on first run
  }
  const seeded: ManagedMenuItem[] = MENU_ITEMS.map((item) => ({
    ...item,
    available: true,
  }));
  await fs.mkdir(path.dirname(MENU_FILE), { recursive: true });
  await fs.writeFile(MENU_FILE, JSON.stringify(seeded, null, 2), "utf-8");
  return seeded;
}

export async function listMenuItems(): Promise<ManagedMenuItem[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("menu_items")
      .select("id, name, price, description, image, categories, badge, available")
      .order("created_at", { ascending: false });

    if (!error && data) {
      if (data.length === 0) {
        const seeded = MENU_ITEMS.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          description: item.description,
          image: item.image,
          categories: item.categories,
          badge: item.badge ?? null,
          available: true,
        }));
        await supabase.from("menu_items").upsert(seeded, { onConflict: "id" });
        return MENU_ITEMS.map((i) => ({ ...i, available: true }));
      }
      return data.map((row) => ({
        id: row.id,
        name: row.name,
        price: Number(row.price),
        description: row.description ?? "",
        image: row.image,
        categories: row.categories ?? [],
        badge: row.badge ?? undefined,
        available: row.available !== false,
      }));
    }
  }

  return ensureLocalMenuStore();
}

export async function createMenuItem(
  input: Omit<ManagedMenuItem, "id"> & { id?: string }
): Promise<ManagedMenuItem> {
  const slug =
    input.id?.trim() ||
    `${input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

  const created: ManagedMenuItem = {
    id: slug,
    name: input.name.trim(),
    price: Number(input.price),
    description: input.description.trim(),
    image:
      input.image.trim() ||
      "https://huawei-food-cms.grab.com/compressed_webp/merchants/1-C8BBVZEHGLEHTJ/hero/a0fb7866eec540d0833881e91447b65c_1782200960040021968.webp",
    categories: input.categories?.length ? input.categories : ["coffee"],
    badge: input.badge?.trim() || undefined,
    available: input.available ?? true,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("menu_items").insert({
      id: created.id,
      name: created.name,
      price: created.price,
      description: created.description,
      image: created.image,
      categories: created.categories,
      badge: created.badge ?? null,
      available: created.available,
    });
    if (!error) return created;
  }

  const items = await ensureLocalMenuStore();
  items.unshift(created);
  await fs.mkdir(path.dirname(MENU_FILE), { recursive: true });
  await fs.writeFile(MENU_FILE, JSON.stringify(items, null, 2), "utf-8");
  return created;
}

export async function updateMenuItem(
  id: string,
  patch: Partial<ManagedMenuItem>
): Promise<ManagedMenuItem | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const updatePayload: Record<string, unknown> = {};
    if (patch.name !== undefined) updatePayload.name = patch.name;
    if (patch.price !== undefined) updatePayload.price = Number(patch.price);
    if (patch.description !== undefined)
      updatePayload.description = patch.description;
    if (patch.image !== undefined) updatePayload.image = patch.image;
    if (patch.categories !== undefined)
      updatePayload.categories = patch.categories;
    if ("badge" in patch) updatePayload.badge = patch.badge ?? null;
    if (patch.available !== undefined)
      updatePayload.available = patch.available;

    const { data, error } = await supabase
      .from("menu_items")
      .update(updatePayload)
      .eq("id", id)
      .select("id, name, price, description, image, categories, badge, available")
      .single();

    if (!error && data) {
      return {
        id: data.id,
        name: data.name,
        price: Number(data.price),
        description: data.description ?? "",
        image: data.image,
        categories: data.categories ?? [],
        badge: data.badge ?? undefined,
        available: data.available !== false,
      };
    }
  }

  const items = await ensureLocalMenuStore();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  items[idx] = {
    ...items[idx],
    ...patch,
    id: items[idx].id,
    price:
      patch.price !== undefined ? Number(patch.price) : items[idx].price,
  };
  await fs.writeFile(MENU_FILE, JSON.stringify(items, null, 2), "utf-8");
  return items[idx];
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (!error) return true;
  }

  const items = await ensureLocalMenuStore();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return false;
  await fs.writeFile(MENU_FILE, JSON.stringify(next, null, 2), "utf-8");
  return true;
}

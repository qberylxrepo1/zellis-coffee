import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { createMenuItem, listMenuItems } from "@/lib/menu-store";

export async function GET() {
  const items = await listMenuItems();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    if (!body.name || body.price === undefined) {
      return NextResponse.json(
        { error: "Product name and price are required." },
        { status: 400 }
      );
    }

    const created = await createMenuItem({
      name: String(body.name),
      price: Number(body.price),
      description: String(body.description ?? ""),
      image: String(body.image ?? ""),
      categories: Array.isArray(body.categories)
        ? body.categories
        : [String(body.category || "coffee")],
      badge: body.badge ? String(body.badge) : undefined,
      available: body.available !== false,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 400 }
    );
  }
}

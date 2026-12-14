import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getStoreSettings, updateStoreSettings } from "@/lib/store-settings";

export async function GET() {
  const settings = await getStoreSettings();
  return NextResponse.json(settings);
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      isOpen?: boolean;
      closedMessage?: string;
    };
    const updated = await updateStoreSettings(body);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to update store settings." },
      { status: 400 }
    );
  }
}

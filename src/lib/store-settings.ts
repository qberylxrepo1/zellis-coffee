import { getSupabaseClient } from "@/lib/supabase";

export interface StoreSettings {
  isOpen: boolean;
  closedMessage: string;
}

const DEFAULT_SETTINGS: StoreSettings = {
  isOpen: true,
  closedMessage: "We are temporarily closed today. Please check back soon.",
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("store_settings")
      .select("is_open, closed_message")
      .eq("id", "default")
      .single();

    if (!error && data) {
      return {
        isOpen: data.is_open !== false,
        closedMessage: data.closed_message || DEFAULT_SETTINGS.closedMessage,
      };
    }
  }
  return DEFAULT_SETTINGS;
}

export async function updateStoreSettings(
  patch: Partial<StoreSettings>
): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const next: StoreSettings = {
    isOpen: patch.isOpen ?? current.isOpen,
    closedMessage: patch.closedMessage?.trim() || current.closedMessage,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("store_settings").upsert({
      id: "default",
      is_open: next.isOpen,
      closed_message: next.closedMessage,
      updated_at: new Date().toISOString(),
    });
  }
  return next;
}

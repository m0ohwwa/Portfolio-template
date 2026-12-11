import { createClient } from "@backend/supabase/server";
import {
  DEFAULT_APPEARANCE_SETTINGS,
  parseAppearanceSettings,
  type AppearanceSettings,
} from "@/features/appearance/settings";

export async function getPublicAppearanceSettings(): Promise<AppearanceSettings> {
  try {
    const supabase = await createClient();
    if (!supabase) return DEFAULT_APPEARANCE_SETTINGS;

    const { data, error } = await supabase
      .from("appearance_settings")
      .select("settings")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data?.settings) {
      return DEFAULT_APPEARANCE_SETTINGS;
    }

    return parseAppearanceSettings(data.settings) ?? DEFAULT_APPEARANCE_SETTINGS;
  } catch {
    return DEFAULT_APPEARANCE_SETTINGS;
  }
}

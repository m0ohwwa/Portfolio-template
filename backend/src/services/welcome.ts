import { createClient } from "@backend/supabase/server";
import {
  DEFAULT_WELCOME_SETTINGS,
  parseWelcomeSettings,
  type WelcomeSettings,
} from "@/features/welcome/settings";

export async function getPublicWelcomeSettings(): Promise<WelcomeSettings> {
  try {
    const supabase = await createClient();
    if (!supabase) return DEFAULT_WELCOME_SETTINGS;

    const { data, error } = await supabase
      .from("welcome_settings")
      .select("settings")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data?.settings) {
      return DEFAULT_WELCOME_SETTINGS;
    }

    return parseWelcomeSettings(data.settings) ?? DEFAULT_WELCOME_SETTINGS;
  } catch {
    return DEFAULT_WELCOME_SETTINGS;
  }
}

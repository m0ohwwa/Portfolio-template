import { createClient } from "@backend/supabase/server";

export async function getPublicSectionIcons(): Promise<Record<string, string>> {
  try {
    const supabase = await createClient();
    if (!supabase) return {};

    const { data, error } = await supabase
      .from("section_icons")
      .select("section_key, icon_url");

    if (error || !data) return {};

    const map: Record<string, string> = {};
    for (const row of data) {
      if (row.icon_url) {
        map[row.section_key] = row.icon_url;
      }
    }
    return map;
  } catch {
    return {};
  }
}
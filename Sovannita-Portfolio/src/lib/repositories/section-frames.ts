import { createClient } from "@/lib/supabase/server";
import type { HeroFrameStyle, HeroShadowStyle } from "@/lib/hero-media";

export interface SectionFrameConfig {
  frameStyle: HeroFrameStyle;
  shadowStyle: HeroShadowStyle;
  shadowColor: string;
  borderColor1: string;
  borderColor2: string;
}

export const DEFAULT_SECTION_FRAME: SectionFrameConfig = {
  frameStyle: "none",
  shadowStyle: "none",
  shadowColor: "#4F46E5",
  borderColor1: "#22D3EE",
  borderColor2: "#A855F7",
};

export async function getPublicSectionFrameStyles(): Promise<
  Record<string, SectionFrameConfig>
> {
  try {
    const supabase = await createClient();
    if (!supabase) return {};

    const { data, error } = await supabase
      .from("section_frame_styles")
      .select(
        "section_key, frame_style, shadow_style, shadow_color, border_color_1, border_color_2",
      );

    if (error || !data) return {};

    const map: Record<string, SectionFrameConfig> = {};
    for (const row of data) {
      map[row.section_key] = {
        frameStyle: (row.frame_style as HeroFrameStyle) ?? "none",
        shadowStyle: (row.shadow_style as HeroShadowStyle) ?? "none",
        shadowColor: row.shadow_color ?? "#4F46E5",
        borderColor1: row.border_color_1 ?? "#22D3EE",
        borderColor2: row.border_color_2 ?? "#A855F7",
      };
    }
    return map;
  } catch {
    return {};
  }
}

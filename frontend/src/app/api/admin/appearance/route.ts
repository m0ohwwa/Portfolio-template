import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";
import { DEFAULT_APPEARANCE_SETTINGS, parseAppearanceSettings } from "@/features/appearance/settings";
import { appearanceSettingsSchema } from "@backend/validation/appearance";

export async function GET() {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("appearance_settings")
    .select("id, settings, updated_at")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const parsed = data?.settings
    ? parseAppearanceSettings(data.settings) ?? DEFAULT_APPEARANCE_SETTINGS
    : DEFAULT_APPEARANCE_SETTINGS;

  return NextResponse.json({ data: parsed }, { status: 200 });
}

export async function PUT(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, appearanceSettingsSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data: existing, error: selectError } = await supabase
    .from("appearance_settings")
    .select("id")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (selectError) {
    return NextResponse.json({ error: selectError.message }, { status: 500 });
  }

  const query = existing?.id
    ? supabase
        .from("appearance_settings")
        .update({ settings: parsed.data })
        .eq("id", existing.id)
        .select("settings")
        .single()
    : supabase
        .from("appearance_settings")
        .insert({ settings: parsed.data })
        .select("settings")
        .single();

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data: data.settings }, { status: 200 });
}

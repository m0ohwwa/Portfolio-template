import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";

const sectionFrameSchema = z.object({
  section_key: z.string().trim().min(1).max(60),
  frame_style: z.enum([
    "none",
    "solid",
    "gradient",
    "circle",
    "rounded",
    "square",
    "polaroid",
  ]),
  shadow_style: z.enum(["none", "soft", "medium", "large", "glow"]),
  shadow_color: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color"),
  border_color_1: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color")
    .default("#22D3EE"),
  border_color_2: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color")
    .default("#A855F7"),
});

export async function GET(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const sectionKey = searchParams.get("section_key");

  if (!sectionKey) {
    return NextResponse.json(
      { error: "section_key query parameter is required." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("section_frame_styles")
    .select("*")
    .eq("section_key", sectionKey)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? null }, { status: 200 });
}

export async function PUT(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, sectionFrameSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data, error } = await supabase
    .from("section_frame_styles")
    .upsert(parsed.data, { onConflict: "section_key" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

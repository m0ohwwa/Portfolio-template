import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";

const sectionIconSchema = z.object({
  section_key: z.string().trim().min(1).max(60),
  icon_url: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => value === "" || /^https?:\/\//i.test(value),
      "Enter a valid image URL",
    ),
});

export async function PUT(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, sectionIconSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data, error } = await supabase
    .from("section_icons")
    .upsert(parsed.data, { onConflict: "section_key" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

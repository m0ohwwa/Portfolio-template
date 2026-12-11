import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";
import { profileSchema } from "@backend/validation/admin";

export async function GET() {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

export async function PUT(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, profileSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .limit(1)
    .maybeSingle();

  const query = existing?.id
    ? supabase
        .from("profiles")
        .update(parsed.data)
        .eq("id", existing.id)
        .select("*")
        .single()
    : supabase.from("profiles").insert(parsed.data).select("*").single();

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

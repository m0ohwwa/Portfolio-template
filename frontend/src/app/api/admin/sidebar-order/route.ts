import { NextResponse } from "next/server";
import { z } from "zod";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";

const sidebarOrderSchema = z.object({
  order: z.array(z.string().trim().min(1)).max(30),
});

export async function GET() {
  const { supabase, user, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data, error } = await supabase
    .from("admin_preferences")
    .select("sidebar_order")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    { data: data?.sidebar_order ?? null },
    { status: 200 },
  );
}

export async function PUT(request: Request) {
  const { supabase, user, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const parsed = await parseValidatedBody(request, sidebarOrderSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data, error } = await supabase
    .from("admin_preferences")
    .upsert(
      { user_id: user.id, sidebar_order: parsed.data.order },
      { onConflict: "user_id" },
    )
    .select("sidebar_order")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data.sidebar_order }, { status: 200 });
}

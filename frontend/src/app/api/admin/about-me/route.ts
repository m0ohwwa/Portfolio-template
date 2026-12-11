import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  parseValidatedBody,
  requireAdminAndClient,
} from "@backend/admin/admin-crud";
import { aboutMeSchema } from "@backend/validation/admin";

export async function GET() {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("profiles")
    .select("about_paragraphs")
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  return NextResponse.json({ data }, { status: 200 });
}

export async function PUT(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, aboutMeSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }
  if (!profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", profile.id)
    .select("about_paragraphs")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

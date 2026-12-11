import { NextResponse } from "next/server";
import { requireAdminAndClient } from "@backend/admin/admin-crud";

export async function GET() {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const [projCats, skillCats, experienceCats] = await Promise.all([
    supabase
      .from("project_categories")
      .select("id, slug, label, display_order")
      .order("display_order", { ascending: true }),
    supabase
      .from("skill_categories")
      .select("id, slug, label, short_label, display_order")
      .order("display_order", { ascending: true }),
    supabase
      .from("experience_categories")
      .select("id, slug, label, display_order")
      .order("display_order", { ascending: true }),
  ]);

  if (projCats.error || skillCats.error || experienceCats.error) {
    return NextResponse.json(
      {
        error:
          projCats.error?.message ??
          skillCats.error?.message ??
          experienceCats.error?.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      projectCategories: projCats.data ?? [],
      skillCategories: skillCats.data ?? [],
      experienceCategories: experienceCats.data ?? [],
    },
    { status: 200 }
  );
}

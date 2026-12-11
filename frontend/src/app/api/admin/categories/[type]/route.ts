import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";
import {
  experienceCategorySchema,
  projectCategorySchema,
  skillCategorySchema,
} from "@backend/validation/admin";

const categoryTypes = {
  project: { table: "project_categories", schema: projectCategorySchema },
  skill: { table: "skill_categories", schema: skillCategorySchema },
  experience: {
    table: "experience_categories",
    schema: experienceCategorySchema,
  },
} as const;

const categoryTypeSchema = z.enum(["project", "skill", "experience"]);

type CategoryType = keyof typeof categoryTypes;

async function getCategoryType(type: string) {
  const parsed = categoryTypeSchema.safeParse(type);
  if (!parsed.success) {
    return {
      categoryType: null,
      errorResponse: NextResponse.json(
        { error: "Unknown category type." },
        { status: 404 }
      ),
    };
  }
  return { categoryType: parsed.data as CategoryType, errorResponse: null };
}

export async function POST(
  request: Request,
  context: { params: Promise<{ type: string }> }
) {
  const { type } = await context.params;
  const { categoryType, errorResponse: typeError } = await getCategoryType(type);
  if (typeError || !categoryType) return typeError!;

  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const config = categoryTypes[categoryType];
  const parsed = await parseValidatedBody(request, config.schema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data, error } = await supabase
    .from(config.table)
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "A category with this slug already exists." : error.message },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 201 });
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseValidatedBody, requireAdminAndClient } from "@backend/admin/admin-crud";
import {
  experienceCategorySchema,
  projectCategorySchema,
  skillCategorySchema,
} from "@backend/validation/admin";
import { uuidSchema } from "@backend/validation/admin";

const categoryTypes = {
  project: { table: "project_categories", schema: projectCategorySchema },
  skill: { table: "skill_categories", schema: skillCategorySchema },
  experience: {
    table: "experience_categories",
    schema: experienceCategorySchema,
  },
} as const;

const categoryTypeSchema = z.enum(["project", "skill", "experience"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const { type, id } = await context.params;
  const parsedType = categoryTypeSchema.safeParse(type);
  if (!parsedType.success) {
    return NextResponse.json({ error: "Unknown category type." }, { status: 404 });
  }

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const config = categoryTypes[parsedType.data];
  const parsedBody = await parseValidatedBody(request, config.schema);
  if (parsedBody.errorResponse || !parsedBody.data) {
    return parsedBody.errorResponse!;
  }

  const { data, error } = await supabase
    .from(config.table)
    .update(parsedBody.data)
    .eq("id", parsedId.data)
    .select("*")
    .single();

  if (error) {
    const isDuplicate = error.code === "23505";
    return NextResponse.json(
      { error: isDuplicate ? "A category with this slug already exists." : error.message },
      { status: isDuplicate ? 409 : error.code === "PGRST116" ? 404 : 500 }
    );
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const { type, id } = await context.params;
  const parsedType = categoryTypeSchema.safeParse(type);
  if (!parsedType.success) {
    return NextResponse.json({ error: "Unknown category type." }, { status: 404 });
  }

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { error } = await supabase
    .from(categoryTypes[parsedType.data].table)
    .delete()
    .eq("id", parsedId.data);

  if (error) {
    const isReferenced = error.code === "23503";
    return NextResponse.json(
      {
        error: isReferenced
          ? "This category is assigned to existing content. Move that content to another category before deleting it."
          : error.message,
      },
      { status: isReferenced ? 409 : 500 }
    );
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true }, { status: 200 });
}

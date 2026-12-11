import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { requireAuthorizedAdminApi } from "@backend/admin/auth";
import { createClient } from "@backend/supabase/server";
import { recordIdSchema } from "@backend/validation/admin";

export async function parseValidatedBody<T>(
  request: Request,
  schema: ZodType<T>
): Promise<{ data: T; errorResponse: null } | { data: null; errorResponse: NextResponse }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      data: null,
      errorResponse: NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      ),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      data: null,
      errorResponse: NextResponse.json(
        {
          error: firstIssue?.message ?? "Validation failed.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      ),
    };
  }

  return { data: parsed.data, errorResponse: null };
}

export async function requireAdminAndClient() {
  const { user, errorResponse } = await requireAuthorizedAdminApi();
  if (errorResponse) {
    return { user: null, supabase: null, errorResponse };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      user: null,
      supabase: null,
      errorResponse: NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      ),
    };
  }

  return { user, supabase, errorResponse: null };
}

export async function handleAdminList(
  table: string,
  orderColumn = "display_order",
  ascending = true
) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order(orderColumn, { ascending });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] }, { status: 200 });
}

export async function handleAdminCreate<T extends Record<string, unknown>>(
  table: string,
  schema: ZodType<T>,
  request: Request
) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, schema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data, error } = await supabase
    .from(table)
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 201 });
}

export async function handleAdminUpdate<T extends Record<string, unknown>>(
  table: string,
  id: string,
  schema: ZodType<T>,
  request: Request
) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const idCheck = recordIdSchema.safeParse(id);
  if (!idCheck.success) {
    return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });
  }

  const parsed = await parseValidatedBody(request, schema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { data, error } = await supabase
    .from(table)
    .update(parsed.data as Record<string, unknown>)
    .eq("id", idCheck.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ data }, { status: 200 });
}

export async function handleAdminDelete(table: string, id: string) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const idCheck = recordIdSchema.safeParse(id);
  if (!idCheck.success) {
    return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });
  }

  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", idCheck.data);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true }, { status: 200 });
}

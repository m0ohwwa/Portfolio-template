import { handleAdminDelete, handleAdminUpdate } from "@/lib/api/admin-crud";
import { languageSchema } from "@/lib/validations/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminUpdate("languages", id, languageSchema, request);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDelete("languages", id);
}

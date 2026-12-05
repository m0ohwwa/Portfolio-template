import {
  handleAdminDelete,
  handleAdminUpdate,
} from "@/lib/api/admin-crud";
import { socialLinkSchema } from "@/lib/validations/admin";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return handleAdminUpdate("social_links", id, socialLinkSchema, request);
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return handleAdminDelete("social_links", id);
}

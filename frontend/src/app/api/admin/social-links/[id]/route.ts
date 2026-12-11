import {
  handleAdminDelete,
  handleAdminUpdate,
} from "@backend/admin/admin-crud";
import { socialLinkSchema } from "@backend/validation/admin";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return handleAdminUpdate("social_links", id, socialLinkSchema, request);
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  return handleAdminDelete("social_links", id);
}

import { NextResponse } from "next/server";
import { requireAuthorizedAdminApi } from "@backend/admin/auth";

export async function GET() {
  const { user, errorResponse } = await requireAuthorizedAdminApi();
  if (errorResponse) {
    return errorResponse;
  }

  return NextResponse.json(
    {
      ok: true,
      admin: {
        id: user.id,
        email: user.email,
      },
    },
    { status: 200 }
  );
}

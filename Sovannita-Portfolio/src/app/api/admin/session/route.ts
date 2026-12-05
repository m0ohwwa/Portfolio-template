import { NextResponse } from "next/server";
import { requireAuthorizedAdminApi } from "@/lib/auth/admin";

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

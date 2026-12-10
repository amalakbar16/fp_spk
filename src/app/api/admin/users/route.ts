import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdminApi } from "@/lib/dal";
import { createAdminUser, getAllAdminUsers } from "@/lib/user-repository";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const users = await getAllAdminUsers();
    return NextResponse.json({
      users,
      currentUserId: auth.user.id,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      username?: string;
      name?: string;
      password?: string;
    };
    const user = await createAdminUser({
      username: body.username ?? "",
      name: body.name ?? "",
      password: body.password ?? "",
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

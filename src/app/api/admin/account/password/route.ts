import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdminApi } from "@/lib/dal";
import { changeOwnPassword } from "@/lib/user-repository";

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    if (!body.currentPassword || !body.newPassword || !body.confirmPassword) {
      return NextResponse.json(
        { error: "Password lama, password baru, dan konfirmasi wajib diisi." },
        { status: 400 }
      );
    }

    if (body.newPassword !== body.confirmPassword) {
      return NextResponse.json(
        { error: "Konfirmasi password baru tidak cocok." },
        { status: 400 }
      );
    }

    await changeOwnPassword(
      auth.user.id,
      body.currentPassword,
      body.newPassword
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}

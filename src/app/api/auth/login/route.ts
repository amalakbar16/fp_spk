import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { verifyPassword } from "@/lib/password";
import { createAdminSessionCookie } from "@/lib/session";
import { findUserAuthByUsername } from "@/lib/user-repository";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = body.username?.trim() ?? "";
    const password = body.password ?? "";
    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const record = await findUserAuthByUsername(username);
    const valid = record
      ? await verifyPassword(password, record.passwordHash)
      : false;

    if (!record || !valid) {
      return NextResponse.json(
        { error: "Kombinasi username dan password salah." },
        { status: 401 }
      );
    }

    await createAdminSessionCookie(
      { id: record.id, username: record.username },
      request
    );

    return NextResponse.json({
      user: {
        id: record.id,
        username: record.username,
        name: record.name,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

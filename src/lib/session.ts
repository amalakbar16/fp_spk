import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  type AdminSessionPayload,
  createSignedSessionToken,
  verifySignedSessionToken,
} from "./session-token.ts";

export function isHttpsRequest(request?: Request): boolean {
  if (process.env.COOKIE_SECURE?.trim().toLowerCase() === "true") {
    return true;
  }
  if (!request) {
    return false;
  }
  if (request.headers.get("x-forwarded-proto") === "https") {
    return true;
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export async function createAdminSessionCookie(
  user: { id: number; username: string },
  request?: Request
): Promise<void> {
  const { token, expiresAt } = createSignedSessionToken({
    userId: user.id,
    username: user.username,
  });
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttpsRequest(request),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function readAdminSessionFromCookies(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySignedSessionToken(token);
}

export async function deleteAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

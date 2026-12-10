import { redirect } from "next/navigation";
import { connection, NextResponse } from "next/server";
import { cache } from "react";
import { readAdminSessionFromCookies } from "./session.ts";
import { type AdminUser, findAdminUserById } from "./user-repository.ts";

/**
 * Mengambil profil admin yang sedang login (atau null bila tidak ada sesi valid).
 * Di-memoize per render pass menggunakan React cache().
 */
export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  const session = await readAdminSessionFromCookies();
  if (!session) return null;

  const user = await findAdminUserById(session.userId);
  if (!user) return null;

  return user;
});

/**
 * Menunda eksekusi ke request-time (RenderStage.Dynamic) sebelum membaca
 * sesi & waktu saat ini agar Cache Components + Partial Prefetching tidak
 * memicu error prerender sync IO (Date.now) di dalam <Suspense>.
 */
export async function getAdminSessionForRender(): Promise<AdminUser | null> {
  await connection();
  return getCurrentAdmin();
}

/**
 * Memastikan Server Component / layout berada dalam sesi admin yang valid;
 * jika tidak, langsung redirect ke /admin/login.
 */
export async function verifyAdminSession(): Promise<AdminUser> {
  const user = await getAdminSessionForRender();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}

/**
 * Guard untuk seluruh Route Handler `/api/admin/*`.
 */
export async function requireAdminApi(): Promise<
  | { user: AdminUser; errorResponse?: undefined }
  | { user?: undefined; errorResponse: NextResponse }
> {
  const user = await getCurrentAdmin();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Autentikasi diperlukan. Silakan login admin terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

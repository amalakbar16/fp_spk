# [030] Autentikasi Admin: Tabel `users`, Login/Logout, Session Cookie & Proteksi Route

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `029`
- **Referensi:** Jurnal Zulfahmi (halaman login & pengujian black box admin), `node_modules/next/dist/docs/01-app/02-guides/authentication.md`, `authentication-with-cache-components.md`, `01-getting-started/16-proxy.md`
- **Tujuan:** Hanya admin yang login yang bisa membuka `/admin/*` dan memanggil `/api/admin/*`.

## Ruang Lingkup / Perubahan
1. **Migration `006_create_users`** (`database/migrations/`): tabel `users` (`id`, `username` UNIQUE, `name`, `password_hash`, `created_at`, `updated_at`). Semua akun di tabel ini berperan sebagai **admin** (sisi user publik tidak login).
2. **Hash password** dengan `node:crypto` `scrypt` + salt acak (tanpa dependency baru); verifikasi pakai `timingSafeEqual`.
3. **Seed admin awal** dari env `ADMIN_USERNAME` / `ADMIN_PASSWORD` (dibuat hanya jika tabel `users` kosong). Tambahkan `SESSION_SECRET` ke `.env.local` & dokumentasi `.env.example`.
4. **Session stateless**: cookie `httpOnly`, `secure` (production), `sameSite=lax`, berisi `userId` + `exp` (8 jam) yang ditandatangani HMAC-SHA256 dengan `SESSION_SECRET` (`src/lib/session.ts`).
5. **Data Access Layer** `src/lib/dal.ts`: `verifySession()` (redirect ke `/admin/login` bila tidak valid) dan `requireAdminApi()` (respon `401` untuk API).
6. **Proteksi berlapis**:
   - `src/proxy.ts`: pengecekan optimistik cookie untuk `/admin/:path*` (kecuali `/admin/login`) dan `/api/admin/:path*`.
   - Pengecekan sesungguhnya di layout/page admin dan setiap Route Handler `/api/admin/*`.
7. **Halaman `/admin/login`**: form username + password, pesan "Kombinasi username dan password salah"; redirect ke `/admin` jika sukses / jika sudah login.
8. **Logout**: tombol di sidebar admin, hapus cookie, kembali ke `/admin/login`. Tampilkan nama admin yang login di sidebar.

## File Terkait
- `database/migrations/006_create_users.sql`, `database/schema.sql`, `src/lib/migrate.ts`, `src/lib/seed.ts`, `src/lib/password.ts`, `src/lib/session.ts`, `src/lib/dal.ts`, `src/proxy.ts`, `src/app/admin/login/page.tsx`, `src/app/api/auth/{login,logout}/route.ts`, `src/components/AppShell.tsx`, `.env.example`, `README.md`

## Kriteria Selesai
- Tanpa cookie: `/admin` → redirect `/admin/login`; `GET /api/admin/alternatives` → `401`.
- Login benar → masuk dashboard; login salah → pesan error; logout → cookie terhapus.
- `tsc`, `lint`, `test`, `next build --webpack` lulus.

# [037] Pemindahan Kredensial Admin Sepenuhnya ke DB (`admin` / `admin123`) & Dukungan `.env` pada Skrip CLI

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Tujuan:** Menghapus variabel `ADMIN_USERNAME`, `ADMIN_NAME`, dan `ADMIN_PASSWORD` dari file environment agar kredensial admin tersimpan murni di database (`users`), menetapkan kredensial awal default ke `admin` / `admin123`, dan memastikan skrip CLI database membaca `.env` maupun `.env.local`.

## Ruang Lingkup / Perubahan
1. **`src/lib/seed.ts`**: `seedDefaultAdminUser()` langsung mengisi akun awal default `username = "admin"`, `name = "Administrator"`, password `"admin123"` (di-hash `scrypt`) saat tabel `users` kosong tanpa membaca env `ADMIN_*`.
2. **`.env.local` & `.env.example`**: Menghapus `ADMIN_USERNAME`, `ADMIN_NAME`, dan `ADMIN_PASSWORD` (mempertahankan `SESSION_SECRET`).
3. **`package.json`**: Memperbarui flag CLI pada skrip `db:migrate`, `db:migrate:fresh`, `db:migrate:status`, `db:seed`, dan `db:fresh` menjadi `--env-file-if-exists=.env --env-file-if-exists=.env.local`.
4. **Database TiDB Cloud**: Memperbarui `password_hash` akun `admin` di tabel `users` menjadi hash dari `admin123`.
5. **`README.md`**: Memperbarui panduan setup env (`.env` / `.env.local`) dan kredensial default `admin` / `admin123`.

## File Terkait
- `src/lib/seed.ts`
- `.env.local`
- `.env.example`
- `package.json`
- `README.md`

## Verifikasi
- `npm run db:migrate:status`: skrip CLI dengan dual `--env-file-if-exists` berjalan lancar (`001`–`007` `[APPLIED]`).
- Uji login live ke `/api/auth/login` dengan `username: "admin"` & `password: "admin123"`: HTTP `200`, dan password lama ditolak (`401`).
- `npx tsc --noEmit`, `npm run lint`, `npm test` (14/14 lulus), dan `npx next build --webpack` lulus.

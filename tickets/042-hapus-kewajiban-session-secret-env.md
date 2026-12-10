# [042] Penghapusan Kewajiban `SESSION_SECRET` di `.env` (Kunci Sesi Otomatis)

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Tujuan:** Menghapus kewajiban mengatur `SESSION_SECRET` pada `.env` lokal maupun Environment Variables production dengan menurunkan kunci HMAC-SHA256 secara otomatis dari konfigurasi database/server, sambil tetap mempertahankan autentikasi login admin dan proteksi `/admin/*`.

## Ruang Lingkup / Perubahan
1. **`src/lib/session-token.ts`**:
   - Memperbarui `getSessionSecret()` agar tidak melempar error di `NODE_ENV === "production"` ketika `SESSION_SECRET` kosong.
   - Bila `SESSION_SECRET` (>= 16 karakter) tidak disetel, kunci sesi 256-bit diturunkan secara deterministik menggunakan `SHA-256` dari kredensial konfigurasi database (`DATABASE_URL` / `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) dan *domain salt* server.
2. **`.env.example`, `README.md`, & `docs/PANDUAN_FRONTEND_USER.md`**:
   - Menghapus kewajiban pengisian `SESSION_SECRET` dari template `.env.example` dan panduan setup lokal/production.
3. **Unit Test (`tests/auth.test.ts`)**:
   - Menambahkan pengujian bahwa `createSignedSessionToken` dan `verifySignedSessionToken` tetap bekerja normal pada `NODE_ENV="production"` tanpa `SESSION_SECRET`.

## File Terkait
- `src/lib/session-token.ts`
- `.env.example`
- `README.md`
- `docs/PANDUAN_FRONTEND_USER.md`
- `tests/auth.test.ts`

## Verifikasi
- `npx tsc --noEmit`, `npm run lint` (`0` error, `0` warning), `npm test` (`15/15` unit test lulus, termasuk uji `NODE_ENV="production"` tanpa `SESSION_SECRET`), dan `npx next build --webpack` (`25/25` route) lulus setelah perubahan kode terakhir.
- Uji live server produksi (`next start -p 3199` dengan `SESSION_SECRET=""` & `NODE_ENV="production"`):
  - `GET /admin` tanpa login → `307` redirect ke `/admin/login`, `GET /api/admin/state` → `401`.
  - `POST /api/auth/login` (`admin` / `admin123`) → `200` + cookie `spk_admin_session`.
  - `GET /admin` & `GET /api/admin/state` terautentikasi → `200`.

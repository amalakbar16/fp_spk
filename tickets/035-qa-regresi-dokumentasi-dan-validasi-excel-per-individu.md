# [035] QA Menyeluruh, Dokumentasi & Validasi Angka terhadap Excel per Individu

- **Status:** `IN_PROGRESS`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `028`–`034`
- **Tujuan:** Memastikan perombakan berjalan benar end-to-end dan angka web cocok dengan perhitungan manual Excel per individu.

## Ruang Lingkup / Perubahan
1. **Validasi Excel (`MENUNGGU EXCEL BARU`):** Setelah Excel per-individu diperbarui (data responden konsisten disalin dari web ke Excel), cocokkan bobot, λmaks, CI, CR, dan ranking SAW minimal 3 responden dan jadikan asersi tetap di `tests/spk-engine.test.ts`.
2. **Uji live server (`next start` — `SELESAI`):**
   - Halaman `/` mengembalikan `200` (placeholder user) tanpa sidebar admin; URL lama (`/geometric-mean`, dst.) me-redirect `307` ke `/admin/responden`.
   - Login salah (`401`), login admin benar (`200` + cookie `spk_admin_session`), seluruh halaman admin (`/admin`, `/admin/kriteria`, `/admin/alternatif`, `/admin/responden`, `/admin/responden/7`, `/admin/pengguna`, `/admin/akun`) mengembalikan `200`.
   - CRUD pengguna admin (`POST`, `DELETE` user sementara, penolakan hapus akun sendiri `400`, ubah password via `/api/admin/account/password`, login ulang password baru) berjalan sesuai, tanpa membocorkan `passwordHash`.
   - Penambahan responden tidak konsisten (`CR > 0,10`) ditolak (`400` admin, `422` publik).
   - Seluruh 5 endpoint `/api/public/*` lolos: `criteria` (6), `alternatives` (30), `questions` (15 pertanyaan, 17 opsi Saaty), `ahp/check` (diagnosis rollback + `crReduction`), `responses` (`201`, `source = public`, `#1 A10`, muncul di `/admin/responden` lalu dibersihkan).
   - Logout menghapus cookie sesi.
3. **Cek keamanan dasar (`SELESAI`):**
   - Tanpa sesi: `/admin/*` me-redirect `307` ke `/admin/login`; seluruh `/api/admin/*` (`state`, `criteria`, `alternatives`, `respondents`, `users`) mengembalikan `401`.
   - `passwordHash`/`password_hash` tidak pernah muncul di respons API pengguna.
4. **Dokumentasi (`SELESAI`):** `README.md` dan `docs/API_PUBLIK.md` diperbarui sesuai alur per individu dan struktur `/admin/*`.

## File Terkait
- `tests/spk-engine.test.ts`, `tests/auth.test.ts`, `tests/consistency-diagnosis.test.ts`, `README.md`, `docs/API_PUBLIK.md`, `tickets/README.md`

## Kriteria Selesai
- [x] `npx tsc --noEmit`, `npm run lint`, `npm test` (14/14 lulus), `npx next build --webpack` (25/25 route), dan uji live server `ALL_LIVE_QA_CHECKS_PASSED`.
- [ ] Poin 1: validasi angka terhadap Excel per-individu setelah file Excel terbaru tersedia.

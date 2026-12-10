# [040] Hapus Tombol Reset Data Responden, Ringkasan Perbandingan Dashboard & Switcher Detail Responden

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Tujuan:** Menghapus tombol destruktif `Reset Data Awal` di halaman responden agar data responden nyata aman, meningkatkan Dashboard menjadi pusat ringkasan perbandingan antar-responden (tanpa Geometric Mean), serta menambahkan dropdown pemilih cepat responden di header halaman detail (`/admin/responden/[id]`).

## Ruang Lingkup / Perubahan
1. **Penghapusan Reset Data Responden**:
   - Menghapus tombol `Reset Data Awal` dan `handleResetRespondents` pada `src/components/RespondentsClient.tsx`.
   - Menghapus handler `PUT` (`action: "reset"`) pada `src/app/api/admin/respondents/route.ts` dan `resetAhpRespondents` pada `src/lib/spk-repository.ts` (tetap mempertahankan `db:reset` CLI untuk keperluan development).
2. **Ringkasan Perbandingan Antar-Responden di Dashboard (`src/components/AdminDashboardClient.tsx`)**:
   - Menambahkan ringkasan **Distribusi Rekomendasi #1 (SAW)** lintas responden konsisten (frekuensi pemenang, persentase, rata-rata `Vi`, dan tautan responden terkait) tanpa menggabungkan bobot Geometric Mean.
   - Meningkatkan tabel bawah menjadi **Perbandingan Bobot AHP & Rekomendasi #1 Antar-Responden** dengan kolom sticky untuk nama responden, highlight bobot kriteria tertinggi per individu, nilai `CR`, skor `Vi`, dan tautan `Detail`.
3. **Dropdown Pemilih Cepat di Detail Responden (`src/components/RespondentDetailClient.tsx`)**:
   - Menambahkan `<select>` pemilih cepat responden (`R7 · Vano`, dst.) beserta tombol navigasi Sebelumnya/Berikutnya di header `/admin/responden/[id]` dengan mempertahankan tab aktif (`?tab=ahp|saw|evaluasi`).
4. **Verifikasi**:
   - Menjalankan `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npx next build --webpack`.

## File Terkait
- `src/components/RespondentsClient.tsx`
- `src/app/api/admin/respondents/route.ts`
- `src/lib/spk-repository.ts`
- `src/components/AdminDashboardClient.tsx`
- `src/components/RespondentDetailClient.tsx`

## Verifikasi
- `npx tsc --noEmit`, `npm run lint` (`0` error, `0` warning), `npm test` (`14/14` unit test lulus), dan `npx next build --webpack` (`25/25` route) lulus setelah perubahan kode terakhir.
- Uji live terhadap server produksi (`next start -p 3199`):
  - `PUT /api/admin/respondents` (`action: "reset"`) → `405 Method Not Allowed` (endpoint reset sudah dihapus).
  - `GET /admin` dan `GET /admin/responden/180001?tab=saw` (terautentikasi admin) → `200 OK`.

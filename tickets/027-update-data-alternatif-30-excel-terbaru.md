# [027] Pembaruan Data 30 Alternatif (A1–A30) Sesuai Excel `SPK - Kelompok 12.xlsx`

- **Status:** `DONE`
- **Tanggal:** 2026-12-06
- **Referensi:** `file tambahan/SPK - Kelompok 12.xlsx` (Sheet `PERHITUNGAN SAW`)
- **Tujuan:** Menyelaraskan data seed dan database TiDB Cloud dengan 30 alternatif (`A1`–`A30`) dari file `SPK - Kelompok 12.xlsx` serta menyesuaikan validasi input agar alternatif dengan kolom kosong sementara (`A28`–`A30`, nilai `0` dan skor kamera manual `20`) dapat tersimpan dan diedit dengan aman.

## Ruang Lingkup / Perubahan
1. **Pembaruan Seed Data 30 Alternatif (`src/lib/seed-data.ts`):**
   - Menambahkan 10 alternatif baru (`A21`–`A30`):
     - `A21`–`A27` lengkap dengan sub-kriteria kamera otomatis (`Samsung A36 5G`, `Poco F7`, `Vivo V50`, `iQOO Neo 10`, `Samsung A56 5G`, `Realme GT 7T 5G`, `Vivo V60 Lite 5G`).
     - `A28` (`TECNO POVA 8 PRO 5G`), `A29` (`OPPO Reno 14F 5G`), dan `A30` (`IQOO Z10R`) sesuai isi Excel saat ini (kolom kosong diisi `0` dan skor kamera manual `20` dengan sub-kriteria `null`).
   - Memperbarui tipe `SeedAlternative` agar field sub-kriteria kamera mendukung `null`.
2. **Upsert Alternatif & Validasi `>= 0` (`src/lib/seed.ts`, `src/lib/seed-cli.ts`, `src/lib/spk-repository.ts`, `src/components/AlternativesClient.tsx`):**
   - Menambahkan `seedDefaultAlternatives(upsertAll)` pada `src/lib/seed.ts` untuk menyinkronkan `A1`–`A30` ke database tanpa menghapus data responden pengguna (`R11: bela` tetap utuh).
   - Menyesuaikan validasi `Prosesor`, `RAM`, `Penyimpanan`, dan `Kapasitas Baterai` menjadi `>= 0` (di backend & input `min={0}` UI) sementara `Harga` tetap wajib `> 0`.
3. **Pembaruan Unit Test & Dokumentasi (`tests/spk-engine.test.ts`, `README.md`):**
   - Memperluas uji skor kamera, nilai `Vi`, dan urutan ranking lengkap untuk seluruh 30 alternatif (`#1 A22 · Poco F7` hingga `#30 A28 · TECNO POVA 8 PRO 5G`) terhadap `SPK - Kelompok 12.xlsx`.

## File Terkait
- `src/lib/seed-data.ts`
- `src/lib/seed.ts`
- `src/lib/seed-cli.ts`
- `src/lib/spk-repository.ts`
- `src/components/AlternativesClient.tsx`
- `tests/spk-engine.test.ts`
- `README.md`

## Verifikasi
- Sinkronisasi ke TiDB Cloud via `seedDefaultAlternatives(true)`: tabel `alternatives` terisi `30` data (`A1`–`A30`), sementara `11` responden (`R1`–`R11`) tetap utuh.
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint` (`eslint`): lulus (`0` error, `0` warning).
- `npm test` (`node --test tests/*.test.ts`): **7/7** unit test lulus (seluruh 30 skor kamera & 30 nilai `Vi` cocok dengan Excel).
- `npx next build --webpack`: lulus (`15/15` route terkompilasi).
- Uji live server (`next start -p 3199`): `GET /api/alternatives` mengembalikan `30` alternatif (`nextCode = A31`), `PUT /api/alternatives/[id]` pada `A28` dengan nilai `0` mengembalikan HTTP `200`, dan `GET /api/spk` mengembalikan `30` alternatif (`#1 A22 · Poco F7 = 0.925709`, `#30 A28 = 0.179335` untuk 11 responden live).

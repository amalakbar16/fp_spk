# [038] Penyederhanaan Skala Saaty Menjadi Angka Ganjil (1, 3, 5, 7, 9)

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Tujuan:** Menyederhanakan pilihan skala Saaty pada kuesioner admin, API publik, diagnosis *rollback*, dan validasi input agar hanya memakai 9 skala ganjil (`9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9`) sehingga tidak membingungkan responden.

## Ruang Lingkup / Perubahan
1. **`src/lib/ahp.ts`**: Mengubah `SAATY_SCALE_OPTIONS` menjadi 9 opsi ganjil (`9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9`); `closestSaatyValue()` dan `isValidSaatyValue()` otomatis mengikuti daftar opsi ini.
2. **`src/lib/spk-repository.ts` & `src/lib/consistency-diagnosis.ts`**: Memvalidasi seluruh input pasangan baik dari API admin maupun publik menggunakan `isValidSaatyValue()` (menolak array non-objek maupun nilai genap `2, 4, 6, 8` dan resiprokalnya), serta memastikan saran *rollback* hanya menyarankan nilai ganjil.
3. **`src/components/RespondentModal.tsx` & `docs/API_PUBLIK.md`**: Memperbarui keterangan skala pada form responden dan kontrak API publik.
4. **Unit test (`tests/spk-engine.test.ts`, `tests/consistency-diagnosis.test.ts`)**: Menambahkan asersi 9 opsi, penolakan nilai genap, serta verifikasi saran diagnosis ganjil.

## File Terkait
- `src/lib/ahp.ts`
- `src/lib/consistency-diagnosis.ts`
- `src/lib/spk-repository.ts`
- `src/components/RespondentModal.tsx`
- `docs/API_PUBLIK.md`
- `tests/spk-engine.test.ts`
- `tests/consistency-diagnosis.test.ts`

## Verifikasi
- `npx tsc --noEmit`, `npm run lint`, `npm test` (14/14 lulus), dan `npx next build --webpack` (25/25 route) lulus setelah perubahan kode terakhir.
- Uji live terhadap server produksi (`next start -p 3199`):
  - `GET /api/public/questions` → `200`, mengembalikan `15` pertanyaan dan `9` opsi ganjil (`9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9`).
  - `POST /api/public/ahp/check` dengan skala genap (`C1:C2 = 2`) → `400` ditolak; dengan data konsisten `R7 · Vano` → `200` (`isConsistent: true`, `cr: 0.099554...`); dengan data tidak konsisten → `200` (`isConsistent: false`) dan seluruh saran `suggestedValue` berada pada skala ganjil Saaty.
  - `POST /api/admin/respondents` (dengan cookie admin) menolak nilai genap (`C1:C2 = 2`) maupun payload array dengan status `400`.
  - Catatan dev server: instance `next dev` yang sudah berjalan sebelumnya pada port `3000` teramati masih menyimpan respons lama (`17` opsi) di memori sehingga perlu di-restart agar memuat perubahan terbaru.

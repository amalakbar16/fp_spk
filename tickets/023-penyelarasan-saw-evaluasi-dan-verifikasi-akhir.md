# [023] Penyelarasan Tautan Alur SAW, Evaluasi & Verifikasi Menyeluruh terhadap Excel (4)

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Referensi:** `file tambahan/SPK - Kelompok 12 (4).xlsx` (Seluruh 4 Sheet)
- **Tujuan:** Memastikan keselarasan istilah, tautan alur antar-halaman pada `/alternatif`, `/saw`, dan `/evaluasi`, serta melakukan verifikasi menyeluruh (unit test, typecheck, lint, production build, dan uji live 7 halaman) agar seluruh angka pada web 100% akurat dan konsisten dengan `SPK - Kelompok 12 (4).xlsx`.

## Latar Belakang
Setelah pemecahan halaman dan penyesuaian alur pada ticket `019`–`022`, diperlukan penyelarasan akhir pada tahap hilir (`Data Alternatif`, `Perhitungan SAW`, dan `Evaluasi & Sensitivitas`) serta pengujian terpadu end-to-end agar seluruh 7 menu berjalan mulus tanpa regresi dan setiap angka dapat dipertanggungjawabkan terhadap Excel terbaru.

## Ruang Lingkup / Perubahan
1. **Penyelarasan Halaman Hilir (`/alternatif`, `/saw`, `/evaluasi`):**
   - `src/components/AlternativesClient.tsx`: Memastikan tautan navigasi alur lanjutan ke `/saw` dan istilah yang digunakan konsisten dengan alur baru.
   - `src/components/SawClient.tsx`: Memastikan header, badge bobot dari `Perhitungan AHP`, dan 4 tahap SAW (`Matriks Keputusan X` + baris bobot AHP & Min/Max, `Matriks Ternormalisasi R`, `Matriks Terbobot W × R & Nilai Preferensi Vi`, serta `Hasil Perankingan Akhir SAW`) selaras dengan sheet `PERHITUNGAN SAW` serta memiliki tautan alur yang konsisten (`← Perhitungan AHP` / `Data Alternatif` dan `Evaluasi & Sensitivitas →`).
   - `src/components/EvaluationClient.tsx`: Memastikan narasi ringkas dan referensi sumber bobot konsisten dengan alur baru (`Responden → Geometric Mean → AHP → SAW`) tanpa menambah kompleksitas berlebih.
2. **Audit & Penambahan Cakupan Unit Test (`tests/spk-engine.test.ts`):**
   - Memverifikasi kesesuaian angka terhadap seluruh 4 sheet `SPK - Kelompok 12 (4).xlsx`:
     - 15 nilai *Geometric Mean* (`GEOMETRIC MEAN!C15:Q15`) & total kolom matriks pairwise (`B26:G26`).
     - Bobot prioritas AHP (`C1`–`C6`), elemen `weightedProductMatrix` (`A × w`), `Weighted Sum`, `Consistency Vector`, `λmaks = 6.341903491`, `CI = 0.06838069812`, `CR = 0.05514572429` (`KONSISTEN`).
     - Skor kamera 20 alternatif dan seluruh 20 nilai `Vi` serta ranking SAW (`#1 A11 · Infinix GT 50 Pro = 0.894225442`, `#2 A8 · Poco X8 Pro = 0.8473864251`, ..., `#20 A19 · Vivo V80 Lite 5G = 0.5067066539`).
     - Helper format jawaban kuesioner (`formatQuestionnaireLabel`).
3. **Verifikasi Build & Uji Live End-to-End:**
   - Menjalankan `npm test`, `npx tsc --noEmit`, `npm run lint`, dan `npx next build --webpack`.
   - Menguji seluruh 7 route halaman (`/`, `/responden`, `/geometric-mean`, `/ahp`, `/alternatif`, `/saw`, `/evaluasi`) dan API (`/api/spk`, `/api/ahp/respondents`, `/api/alternatives`, `/api/criteria`) terhadap MySQL Laragon.

## File Terkait
- `src/components/AlternativesClient.tsx`
- `src/components/SawClient.tsx`
- `src/components/EvaluationClient.tsx`
- `tests/spk-engine.test.ts`

## Verifikasi
- `npm test` (`node --test tests/*.test.ts`): **7/7** unit test lulus (mencakup seluruh 4 sheet `SPK - Kelompok 12 (4).xlsx`, `weightedProductMatrix`, `weightedSum`, `consistencyVector`, 20 nilai `Vi` & ranking lengkap SAW, serta `formatQuestionnaireLabel`).
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint` (`eslint`): lulus (`0` error, `0` warning).
- `npx next build --webpack`: lulus (`15/15` route terkompilasi).
- `npm run db:migrate:status`: migration `001`–`005` seluruhnya berstatus `[APPLIED]`.
- Uji live server (`next start -p 3199`): seluruh 7 halaman (`/`, `/responden`, `/geometric-mean`, `/ahp`, `/alternatif`, `/saw`, `/evaluasi`) dan 5 API (`/api/spk`, `/api/ahp`, `/api/ahp/respondents`, `/api/alternatives`, `/api/criteria`) mengembalikan HTTP `200`; uji CRUD responden & alternatif (`POST`/`PUT`/`DELETE`) dan penolakan duplikat (`409`) berjalan normal lalu kembali bersih (`10` responden, `20` alternatif, `CR = 0.055146`, `#1 A11 = 0.894225`).

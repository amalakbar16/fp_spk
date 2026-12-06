# [020] Penyesuaian Halaman Data Responden ke Format Kuesioner Murni (Tanpa AHP & CR Individu)

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Referensi:** `file tambahan/SPK - Kelompok 12 (4).xlsx` (Sheet `RESPONDEN`)
- **Tujuan:** Menyelaraskan halaman `/responden` dengan sheet `RESPONDEN` agar murni berfokus pada pengelolaan data kuesioner responden (identitas dan 15 pasangan perbandingan kriteria) tanpa menampilkan bobot `C1–C6`, `CR Individu`, baris rekap `GEO`, maupun modal perhitungan AHP individu.

## Latar Belakang
Pada alur revisi dosen di `SPK - Kelompok 12 (4).xlsx`, sheet `RESPONDEN` hanya memuat data mentah kuesioner responden (`Timestamp`, `Nama Lengkap / Inisial`, `Status / Peran Responden`, dan 15 jawaban perbandingan berpasangan). Pengecekan konsistensi (`CR`) tidak dilakukan per individu di tahap responden, melainkan dilakukan di tahap `PERHITUNGAN AHP` setelah seluruh jawaban diagregasikan dengan `GEOMETRIC MEAN`.

## Ruang Lingkup / Perubahan
1. **Penyederhanaan Tabel & Halaman `/responden` (`src/components/RespondentsClient.tsx`):**
   - Menghapus kolom bobot individu `C1`–`C6`, kolom `CR Individu`, badge `GeoMean CR` di toolbar, baris ringkasan `GEO` di bagian bawah tabel, serta modal `Detail` perhitungan AHP individu (`AhpCalculationView`).
   - Menyusun tabel kuesioner responden agar menampilkan:
     - Identitas responden (`Kode`, `Nama & Peran`, `Waktu Pengisian`).
     - Jawaban 15 pasangan perbandingan berpasangan (menampilkan keterangan jawaban kuesioner ala Excel seperti `Kriteria Pertama (Skala 3)` / `Sama Penting (Skala 1)` / `Kriteria Kedua (Skala 7)` beserta nilai numerik Saaty yang ringkas & mudah dibaca).
     - Kolom `Aksi` (`Edit`, `Hapus`).
   - Mempertahankan fitur pencarian (`Search`), `Tambah Responden`, `Edit`, `Hapus` (beserta modal konfirmasi & penjagaan minimal 1 responden), serta tombol `Reset 10 Responden`.
   - Menambahkan tautan navigasi alur lanjutan ke tahap berikutnya (`Lanjut ke Geometric Mean →` `/geometric-mean`).
2. **Penyederhanaan Modal Tambah / Edit Responden (`src/components/RespondentModal.tsx`):**
   - Menghapus blok *Pratinjau Otomatis Bobot & Konsistensi Responden (CR Individu)* dari modal agar selaras dengan alur baru dan tampilan form lebih fokus serta minimalis.
   - Memastikan label 15 pasangan perbandingan kriteria (Pertama vs Kedua) dan pilihan skala Saaty tetap jelas saat tambah/edit responden.
3. **Helper Format Jawaban Kuesioner (`src/lib/format.ts`):**
   - Menambahkan helper `formatQuestionnaireLabel(value: number)` untuk memetakan nilai numerik Saaty (`1..9` dan `1/9..1/2`) ke format teks kuesioner (`Sama Penting (Skala 1)`, `Kriteria Pertama (Skala X)`, `Kriteria Kedua (Skala X)`) agar konsisten dengan sheet `RESPONDEN`.
4. **Penyesuaian API & Repository (`src/lib/spk-repository.ts`, `src/app/api/ahp/respondents/route.ts`):**
   - Memastikan operasi CRUD responden (`GET`, `POST`, `PUT`, `DELETE`, dan `reset`) tetap bekerja mulus ke MySQL dan otomatis memicu pembaruan hasil pada halaman `Geometric Mean`, `Perhitungan AHP`, dan `Perhitungan SAW`.

## File Terkait
- `src/components/RespondentsClient.tsx`
- `src/components/RespondentModal.tsx`
- `src/lib/format.ts`

## Verifikasi
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint` (`eslint`): lulus (`0` error, `0` warning).
- `npm test` (`node --test tests/*.test.ts`): **6/6** test lulus.
- Verifikasi `formatQuestionnaireLabel`: nilai `1`, `3`, `5`, `9`, `1/3`, `1/7` terpetakan ke `Sama Penting (Skala 1)`, `Kriteria Pertama (Skala 3/5/9)`, dan `Kriteria Kedua (Skala 3/7)`.
- `npx next build --webpack`: lulus (`14/14` route terbentuk termasuk `/responden`).
- Inspeksi HTML hasil prerender `.next/server/app/responden.html`: tidak memuat teks `CR Individu` maupun `GEO`.

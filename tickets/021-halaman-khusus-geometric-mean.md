# [021] Halaman Khusus Geometric Mean (Konversi Skala Saaty & Matriks Pairwise Agregasi)

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Referensi:** `file tambahan/SPK - Kelompok 12 (4).xlsx` (Sheet `GEOMETRIC MEAN`)
- **Tujuan:** Membuat halaman khusus `/geometric-mean` untuk menampilkan tahap agregasi jawaban seluruh responden menggunakan *Geometric Mean* hingga terbentuknya *Matriks Perbandingan Berpasangan (Pairwise Comparison)* yang siap dipakai pada tahap AHP.

## Latar Belakang
Pada `SPK - Kelompok 12 (4).xlsx`, tahap kedua setelah pengumpulan data `RESPONDEN` adalah sheet `GEOMETRIC MEAN` yang terdiri dari dua langkah jelas: (1) mengonversi jawaban kuesioner seluruh responden ke skala numerik Saaty lalu menghitung *Geometric Mean* per pasangan kriteria, dan (2) menyusun hasil *Geometric Mean* beserta resiprokalnya ke dalam matriks *Pairwise Comparison* $6 \times 6$ lengkap dengan total kolom. Memisahkan tahap ini dari `/ahp` membuat alur web jauh lebih terstruktur dan tidak padat dalam satu halaman panjang.

## Ruang Lingkup / Perubahan
1. **Route & Komponen Baru (`/geometric-mean`):**
   - Membuat `src/app/geometric-mean/page.tsx` dengan metadata judul halaman yang sesuai.
   - Membuat `src/components/GeometricMeanClient.tsx` yang mengambil data live dari `GET /api/spk`.
2. **Bagian 1 — Konversi Jawaban Responden ke Skala Numerik Saaty & Hasil Geometric Mean:**
   - Menampilkan tabel konversi nilai numerik Saaty untuk 15 pasangan perbandingan kriteria dari seluruh responden aktif (`R1`..`Rn`).
   - Menampilkan hasil **Geometric Mean** tiap pasangan (`a_ij = (∏ a_ij^(k))^(1/n)`) dan nilai **Resiprokal** (`1 / a_ij`) dengan presisi 4 desimal yang cocok 100% dengan sel `C15:Q15` pada sheet `GEOMETRIC MEAN` (misal `C1:C2 = 1.1445`, `C1:C3 = 1.5017`, ..., `C5:C6 = 0.9110`).
   - Menyertakan keterangan singkat rumus *Geometric Mean* tanpa narasi berlebih agar minimalis dan jelas saat dipresentasikan.
3. **Bagian 2 — Matriks Perbandingan Berpasangan (Pairwise Comparison):**
   - Menampilkan matriks $6 \times 6$ yang diisi langsung dari hasil *Geometric Mean* pada Bagian 1:
     - Diagonal utama bernilai `1`.
     - Segitiga atas berisi 15 nilai *Geometric Mean* (`a_ij`).
     - Segitiga bawah berisi nilai resiprokal otomatis (`1 / a_ij`).
     - Baris `TOTAL` di bagian bawah untuk jumlah setiap kolom (`4.4973`, `3.8113`, `7.1412`, `6.5048`, `16.8966`, `8.0759`).
4. **Navigasi Alur Antar-Tahap:**
   - Menambahkan tombol pintasan minimalis di header: kembali ke `Responden` (`/responden`) dan lanjut ke `Perhitungan AHP` (`/ahp`).

## File Terkait
- `src/app/geometric-mean/page.tsx` *(baru)*
- `src/components/GeometricMeanClient.tsx` *(baru)*

## Verifikasi
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint`: lulus (`0` error, `0` warning).
- `npx next build --webpack`: lulus (`15/15` route terbentuk termasuk `/geometric-mean`).
- Inspeksi `.next/server/app/geometric-mean.html` & uji live server `/geometric-mean` (HTTP `200`): tabel konversi nilai Saaty 10 responden, baris *Geometric Mean* (`1.1445`, `1.5017`, ..., `0.9110`), resiprokal, serta matriks *Pairwise Comparison* $6 \times 6$ + baris `TOTAL` (`4.4973`, ..., `8.0759`) tampil sinkron tanpa duplikasi normalisasi/CR AHP.
- Uji alur live CRUD (`POST`/`PUT`/`DELETE` `/api/ahp/respondents`): perubahan responden otomatis memperbarui nilai *Geometric Mean* pada `/api/spk`.

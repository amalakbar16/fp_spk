# [022] Penyesuaian Halaman Perhitungan AHP & Penambahan Tabel Perkalian Matriks (A × w)

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Referensi:** `file tambahan/SPK - Kelompok 12 (4).xlsx` (Sheet `PERHITUNGAN AHP`)
- **Tujuan:** Merampingkan halaman `/ahp` agar fokus khusus pada perhitungan bobot kriteria dan uji konsistensi AHP (setelah Geometric Mean dipisah ke `/geometric-mean`), serta menambahkan tabel perkalian matriks `A × w` (*Weighted Product Matrix*) pada tahap Uji Konsistensi agar runtut persis seperti sheet `PERHITUNGAN AHP`.

## Latar Belakang
Sebelumnya, halaman `/ahp` menampilkan daftar kriteria & bobot akhir di bagian paling atas, diikuti tabel Geometric Mean, baru kemudian matriks AHP. Selain itu, pada tahap Uji Konsistensi, tampilan web sebelumnya langsung melompat ke tabel `Weighted Sum | Bobot | Consistency Vector` tanpa menampilkan rincian matriks perkalian `A × w` (`a_ij × w_j`) padahal sheet `PERHITUNGAN AHP` (baris 24–30) menampilkannya secara eksplisit dan engine `src/lib/ahp.ts` sudah menghitung `weightedProductMatrix`.

## Ruang Lingkup / Perubahan
1. **Penataan Ulang Halaman `/ahp` (`src/components/AhpClient.tsx`):**
   - Menghapus tabel perhitungan Geometric Mean dari `/ahp` (karena sudah dipindah ke `/geometric-mean`).
   - Memperbarui judul halaman menjadi **Perhitungan AHP & Uji Konsistensi**, dilengkapi badge status konsistensi (`CR = 0.0551 · KONSISTEN`) dan tombol navigasi alur minimalis (`← Geometric Mean` dan `Perhitungan SAW →`).
   - Menyusun alur konten halaman `/ahp` secara runtut mengikuti sheet `PERHITUNGAN AHP`:
     1. **Matriks Perbandingan Berpasangan Kriteria** (bersumber dari hasil Geometric Mean + baris `TOTAL` kolom).
     2. **Matriks Normalisasi & Bobot Prioritas Kriteria** (`a_ij / total kolom`, kolom `Bobot Prioritas (w)`, kolom `Persentase`, dan baris `TOTAL`).
     3. **Uji Konsistensi AHP (`CR ≤ 0,10`)**:
        - **3a. Hitung Weighted Sum Vector (`A × w`):** Tabel perkalian setiap elemen matriks pairwise dengan bobot prioritas (`a_ij × w_j`) beserta kolom `Weighted Sum` (`∑ a_ij · w_j`) di kolom terakhir.
        - **3b. Consistency Vector & $\lambda_{\text{maks}}$:** Tabel `Kriteria | Weighted Sum | Bobot (w) | Consistency Vector (WS / w)` dilengkapi baris rata-rata `λmaks`.
        - **3c. Consistency Ratio (`CR`) & Kesimpulan:** Ringkasan `n`, `λmaks`, `CI`, `RI`, `CR` (4 desimal), tabel referensi `RI` Saaty (`n = 1..10`), serta kesimpulan `KONSISTEN` / `TIDAK KONSISTEN`.
     4. **Ringkasan Kriteria & Pengaturan Metadata Kriteria:** Tabel daftar 6 kriteria (`C1`–`C6`, jenis `Cost`/`Benefit`, satuan, bobot akhir AHP, keterangan skala) beserta modal `Edit` kriteria yang ditempatkan rapi tanpa memutus alur perhitungan AHP.
2. **Pembaruan Komponen `src/components/AhpCalculationView.tsx`:**
   - Menambahkan tampilan tabel *Weighted Product Matrix* (`ahp.weightedProductMatrix`) lengkap dengan kolom `Weighted Sum` sebelum tabel *Consistency Vector*.
   - Membersihkan prop/kode legacy yang tidak lagi digunakan (seperti mode edit matriks manual `editable` / `onPairChange` / `showFractionLabels`) agar komponen bersih dan minimalis.

## File Terkait
- `src/components/AhpClient.tsx`
- `src/components/AhpCalculationView.tsx`

## Verifikasi
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint`: lulus (`0` error, `0` warning).
- `npm test`: uji `weightedProductMatrix`, `weightedSum`, `consistencyVector`, $\lambda_{\text{maks}} = 6.341903491$, `CI = 0.06838069812`, `RI = 1.24`, dan `CR = 0.05514572429` (`KONSISTEN`) lulus 100% sesuai Excel.
- `npx next build --webpack` & uji live `/ahp` (HTTP `200`): urutan bagian 1–4 tampil bersih tanpa duplikasi tabel *Geometric Mean*.

# [032] Halaman Responden & Detail Perhitungan AHP per Individu

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `028`, `029`
- **Tujuan:** Admin dapat melihat setiap responden beserta perhitungan AHP lengkapnya, dan menyalin data ke Excel untuk validasi manual.

## Ruang Lingkup / Perubahan
1. **Daftar `/admin/responden`**
   - Kolom: Kode, Nama, Tanggal isi, Sumber (`Admin` / `Publik`), CR (4 desimal), Status (`KONSISTEN` — seluruh responden tersimpan telah lulus CR ≤ 0,10), Rekomendasi #1, aksi Detail / Ubah / Hapus.
   - Tambah & ubah responden tetap via `RespondentModal` (format kuesioner); tampilkan CR **langsung saat mengisi** dan tombol Simpan nonaktif bila CR > 0,10 (sesuai aturan Ticket `028`).
   - Migration kecil: kolom `source` (`admin`/`public`) pada `ahp_respondents` (default `admin`).
2. **Detail `/admin/responden/[id]`** – bagian AHP (memakai ulang `AhpCalculationView`):
   1. Jawaban kuesioner (15 pasang, label kuesioner).
   2. Matriks perbandingan berpasangan 6×6 + jumlah kolom.
   3. Normalisasi & bobot prioritas (w).
   4. Uji konsistensi: `A × w`, vektor konsistensi, λmaks, CI, RI, CR + kesimpulan.
3. **Tombol "Salin ke Excel"** per bagian (copy TSV ke clipboard: jawaban, matriks, bobot) agar data mudah ditempel ke Excel untuk validasi manual.
4. Hapus sisa UI/teks yang menyebut Geometric Mean atau bobot kelompok.

## File Terkait
- `src/app/admin/responden/page.tsx`, `src/app/admin/responden/[id]/page.tsx`, `src/components/RespondentsClient.tsx`, `src/components/RespondentModal.tsx`, `src/components/RespondentDetailClient.tsx` (baru), `src/components/AhpCalculationView.tsx`, `database/migrations/007_add_respondent_source.sql`

## Kriteria Selesai
- Angka bobot & CR di detail sama dengan perhitungan engine Ticket `028`.
- Data TSV hasil "Salin ke Excel" bisa ditempel rapi ke Excel (kolom terpisah).
- `tsc`, `lint`, `test`, `next build --webpack` lulus.

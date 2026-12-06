# [024] Perbaikan Tampilan Error Modal, Empty State SAW/Evaluasi, Presisi Header A×w, & Metadata Judul Halaman

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Tujuan:** Memperbaiki temuan bug UX, empty-state, presisi label tabel, dan metadata judul halaman yang ditemukan saat pengujian audit pasca-implementasi Ticket `019`–`023`.

## Temuan Pengujian (Root Cause)
1. **Pesan Error Modal Tertutup Backdrop (`AlternativesClient.tsx` & `AhpClient.tsx`):**
   - Pada `AlternativesClient.tsx`, kegagalan simpan (`409` kode duplikat seperti `A1` atau `400` validasi) memanggil `setError(...)` yang dirender di halaman belakang backdrop `fixed inset-0 z-50`, sehingga pesan error tidak terlihat saat modal Tambah/Edit terbuka.
   - Pola serupa terjadi pada modal `Edit Kriteria` di `AhpClient.tsx` (`handleSaveCriterion` memanggil `setError(...)` di belakang modal).
2. **Halaman Kosong (`return null`) saat Alternatif Kosong (`EvaluationClient.tsx` & `SawClient.tsx`):**
   - Jika daftar alternatif kosong (`0` data), `EvaluationClient.tsx` mengembalikan `null` (layar kosong tanpa pesan), dan `SawClient.tsx` menampilkan tabel kosong tanpa panduan menuju `/alternatif`.
3. **Presisi Header Bobot pada Tabel `3a. A × w` (`AhpCalculationView.tsx`):**
   - Header kolom tabel `3a` menampilkan `w` dengan 4 desimal (`w=0.2056`), padahal perhitungan sel di bawahnya (`a_ij × w_j`) memakai bobot 6 desimal (`0.205607`) seperti pada tabel 2 dan 3b. Menyeragamkannya ke 6 desimal mencegah kebingungan saat verifikasi manual.
4. **Metadata `<title>` Halaman Belum Seragam (`page.tsx`):**
   - Halaman `/responden`, `/ahp`, `/alternatif`, `/saw`, dan `/evaluasi` belum mengekspor `metadata` judul spesifik seperti `/geometric-mean`.

## Ruang Lingkup / Perubahan
1. **`src/components/AlternativesClient.tsx`:**
   - Menambahkan state `modalError` dan merender kotak alert error di dalam modal Tambah/Edit Alternatif (sekaligus mereset `modalError` saat membuka/menutup modal).
2. **`src/components/AhpClient.tsx`:**
   - Menambahkan state `modalError` pada modal Edit Kriteria agar pesan error validasi/server tampil langsung di dalam modal.
3. **`src/components/SawClient.tsx` & `src/components/EvaluationClient.tsx`:**
   - Menambahkan tampilan *empty state* yang jelas dengan tautan menuju `/alternatif` apabila `alternatives.length === 0` (menggantikan `return null` pada `EvaluationClient`).
4. **`src/components/AhpCalculationView.tsx`:**
   - Memperbarui tampilan bobot di header tabel `3a` dari 4 desimal menjadi 6 desimal (`formatDecimal(ahp.weights[j], 6)`).
5. **Metadata Halaman (`src/app/responden/page.tsx`, `src/app/ahp/page.tsx`, `src/app/alternatif/page.tsx`, `src/app/saw/page.tsx`, `src/app/evaluasi/page.tsx`):**
   - Menambahkan `export const metadata: Metadata` dengan judul masing-masing halaman secara konsisten.

## File Terkait
- `src/components/AlternativesClient.tsx`
- `src/components/AhpClient.tsx`
- `src/components/AhpCalculationView.tsx`
- `src/components/SawClient.tsx`
- `src/components/EvaluationClient.tsx`
- `src/app/responden/page.tsx`
- `src/app/ahp/page.tsx`
- `src/app/alternatif/page.tsx`
- `src/app/saw/page.tsx`
- `src/app/evaluasi/page.tsx`

## Verifikasi
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint` (`eslint`): lulus (`0` error, `0` warning).
- `npm test` (`node --test tests/*.test.ts`): **7/7** unit test lulus.
- `npx next build --webpack`: lulus (`15/15` route terkompilasi).
- Inspeksi `<title>` pada hasil prerender `.next/server/app/*.html`: seluruh 7 halaman memiliki judul spesifik yang konsisten.
- Uji live server (`next start -p 3199`): seluruh 7 halaman dan 5 API mengembalikan HTTP `200`, penolakan duplikat alternatif `A1` (`409`), uji CRUD responden & alternatif lulus, dan database kembali bersih (`10` responden, `20` alternatif, `CR = 0.055146`, `#1 A11 = 0.894225`).

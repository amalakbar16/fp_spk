# [019] Restrukturisasi Navigasi 7 Menu & Penyelarasan Beranda Sesuai Alur 4 Tahap Excel

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Referensi:** `file tambahan/SPK - Kelompok 12 (4).xlsx`
- **Tujuan:** Menata ulang menu navigasi sidebar menjadi 7 menu berurutan yang mencerminkan alur terstruktur revisi dosen (`Responden → Geometric Mean → Perhitungan AHP → Perhitungan SAW`), serta menyelaraskan halaman Beranda agar tetap minimalis, jelas, dan tidak berlebihan.

## Latar Belakang
Pada revisi Excel terbaru (`SPK - Kelompok 12 (4).xlsx`), dosen mengarahkan agar alur perhitungan disusun terstruktur per tahap dalam 4 sheet terpisah: `RESPONDEN`, `GEOMETRIC MEAN`, `PERHITUNGAN AHP`, dan `PERHITUNGAN SAW`. Sebelumnya di web, `Geometric Mean` dan `AHP` digabung dalam satu menu (`/ahp`). Pemisahan menu secara runtut diperlukan agar alur presentasi dan penelusuran perhitungan mudah diikuti.

## Ruang Lingkup / Perubahan
1. **Struktur Navigasi Sidebar 7 Menu Runtut (`src/components/AppShell.tsx`):**
   - Memperbarui `NAV_ITEMS` secara berurutan menjadi:
     1. `Beranda` (`/`)
     2. `Responden` (`/responden`)
     3. `Geometric Mean` (`/geometric-mean`)
     4. `Perhitungan AHP` (`/ahp`)
     5. `Data Alternatif` (`/alternatif`)
     6. `Perhitungan SAW` (`/saw`)
     7. `Evaluasi & Sensitivitas` (`/evaluasi`)
   - Memilih ikon `lucide-react` yang konsisten dan mudah dibedakan untuk setiap menu (termasuk menu baru `Geometric Mean`).
2. **Penyelarasan Halaman Beranda (`src/components/OverviewClient.tsx`):**
   - Menyelaraskan deskripsi ringkas di header agar menjelaskan alur 4 tahap secara runtut: **Responden → Geometric Mean → Perhitungan AHP → Perhitungan SAW**.
   - Memperbarui tombol pintasan di header Beranda agar selaras dengan struktur menu baru (tetap ringkas dan tidak berlebihan).
   - Mempertahankan tampilan minimalis 4 kartu KPI (`Responden & Kriteria`, `Data Alternatif`, `Consistency Ratio AHP`, `Rekomendasi #1 SAW`), daftar Bobot Prioritas Kriteria, dan tabel 5 Besar Rekomendasi Smartphone.
3. **Pembaruan Referensi Dokumentasi (`src/lib/seed-data.ts`, `README.md`):**
   - Memperbarui catatan/komentar referensi file Excel dari `SPK - Kelompok 12 (3).xlsx` menjadi `SPK - Kelompok 12 (4).xlsx` dan memperbarui daftar menu pada `README.md`.

## File Terkait
- `src/components/AppShell.tsx`
- `src/components/OverviewClient.tsx`
- `src/lib/seed-data.ts`
- `README.md`

## Verifikasi
- `npx tsc --noEmit`: lulus (0 error).
- `npm run lint` (`eslint`): lulus (0 error, 0 warning).
- `npm test` (`node --test tests/*.test.ts`): **6/6 test lulus**.
- `npx next build --webpack`: lulus (14/14 route terkompilasi dan ter-prerender).
- Inspeksi HTML hasil prerender `.next/server/app/index.html`: seluruh 7 item menu (`Beranda`, `Responden`, `Geometric Mean`, `Perhitungan AHP`, `Data Alternatif`, `Perhitungan SAW`, `Evaluasi & Sensitivitas`) dan rute terkait tampil lengkap.

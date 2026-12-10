# Sistem Ticketing Proyek SPK (AHP + SAW)

Folder `tickets/` digunakan untuk mendokumentasikan **setiap rencana, setup awal, penambahan fitur, perbaikan bug, dan perubahan** pada proyek web **Sistem Pendukung Keputusan Pemilihan Smartphone Bagi Mahasiswa (AHP & SAW)**.

## Aturan Penamaan & Alur Kerja
1. **Format nama file:** `NNN-judul-singkat.md` (contoh: `001-setup-nextjs-sqlite.md`, `002-ahp-saw-engine.md`).
2. **Satu ticket untuk satu unit pekerjaan/perubahan** agar riwayat pengembangan mudah dilacak untuk kebutuhan laporan maupun persiapan ujian lisan UAS.
3. **Status ticket:**
   - `PLANNED` — sudah direncanakan, belum dikerjakan
   - `IN_PROGRESS` — sedang dikerjakan
   - `DONE` — selesai diimplementasikan dan terverifikasi
4. Setiap ticket `DONE` wajib mencatat daftar file yang dibuat/diubah serta hasil verifikasi (test/build).

## Template Ticket Standar
```markdown
# [NNN] Judul Ticket

- **Status:** PLANNED | IN_PROGRESS | DONE
- **Tanggal:** YYYY-MM-DD
- **Tujuan:** Penjelasan singkat tujuan ticket.

## Ruang Lingkup / Perubahan
- Poin pekerjaan...

## File Terkait
- `path/ke/file`

## Verifikasi
- Hasil test / build / pengecekan...
```

## Daftar Indeks Ticket

| Kode | Judul | Status | File |
| :--- | :--- | :--- | :--- |
| `000` | Master Plan Proyek Web SPK (Next.js + MySQL Laragon) | `DONE` | [000-plan-master.md](./000-plan-master.md) |
| `001` | Setup Proyek Next.js, Tailwind CSS, & Database MySQL Laragon + Seed Excel | `DONE` | [001-setup-nextjs-mysql.md](./001-setup-nextjs-mysql.md) |
| `002` | Engine Perhitungan AHP, SAW, Kalkulator Kamera, & REST API | `DONE` | [002-ahp-saw-engine-and-api.md](./002-ahp-saw-engine-and-api.md) |
| `003` | Layout Utama & Halaman Beranda (Ringkasan Studi Kasus) | `DONE` | [003-ui-layout-dan-beranda.md](./003-ui-layout-dan-beranda.md) |
| `004` | Halaman Kriteria & Pembobotan AHP (Matriks + Tahapan + Uji CR) | `DONE` | [004-halaman-kriteria-ahp.md](./004-halaman-kriteria-ahp.md) |
| `005` | Halaman Data Alternatif (CRUD + Kalkulator Sub-Kriteria Kamera) | `DONE` | [005-halaman-alternatif-crud.md](./005-halaman-alternatif-crud.md) |
| `006` | Halaman Perhitungan SAW Step-by-Step, Evaluasi, & Analisis Sensitivitas | `DONE` | [006-halaman-saw-dan-evaluasi.md](./006-halaman-saw-dan-evaluasi.md) |
| `007` | Pemindahan Proyek ke Root & Sistem Migration MySQL | `DONE` | [007-pindah-root-dan-mysql-migrations.md](./007-pindah-root-dan-mysql-migrations.md) |
| `008` | Integrasi Data Kuesioner 10 Responden AHP, 3 Mode Sumber Bobot, & CRUD Responden | `DONE` | [008-responden-kuesioner-ahp-dan-crud.md](./008-responden-kuesioner-ahp-dan-crud.md) |
| `009` | Penghapusan Mode Matriks Manual & Penambahan Menu Khusus CRUD Responden | `DONE` | [009-hapus-matriks-manual-dan-menu-crud-responden.md](./009-hapus-matriks-manual-dan-menu-crud-responden.md) |
| `010` | Sticky / Fixed Dropdown Pemilih Sumber Bobot Saat Konten Di-scroll | `DONE` | [010-sticky-dropdown-sumber-bobot-saat-scroll.md](./010-sticky-dropdown-sumber-bobot-saat-scroll.md) |
| `011` | Audit & Verifikasi Selisih Rumus AHP Responden (Farrel) Antara Web dan Excel | `DONE` | [011-cek-selisih-rumus-ahp-responden-vs-excel.md](./011-cek-selisih-rumus-ahp-responden-vs-excel.md) |
| `012` | Konsistensi Tipe Cursor (Pointer / Not-Allowed) pada Elemen Interaktif | `DONE` | [012-konsistensi-cursor-pointer-interaktif.md](./012-konsistensi-cursor-pointer-interaktif.md) |
| `013` | Menu Khusus Geometric Mean (AIJ) & Perbandingan Terhadap Rata-rata Bobot AIP | `DONE` | [013-menu-geometric-mean-dan-perbandingan-aip.md](./013-menu-geometric-mean-dan-perbandingan-aip.md) |
| `014` | Penghapusan Geometric Mean (AIP Murni) & Penyederhanaan Teks UI Redundan | `DONE` | [014-hapus-geomean-dan-ringkas-ui.md](./014-hapus-geomean-dan-ringkas-ui.md) |
| `015` | Penyeragaman Tampilan CR (4 Desimal + Status Konsisten) & Penghapusan Keterangan Target 30 | `DONE` | [015-seragamkan-tampilan-cr-dan-hapus-target-30.md](./015-seragamkan-tampilan-cr-dan-hapus-target-30.md) |
| `016` | Penambahan Fitur & Menu Geometric Mean (AIJ) dengan Tampilan CR Seragam | `DONE` | [016-tambahkan-kembali-geometric-mean.md](./016-tambahkan-kembali-geometric-mean.md) |
| `017` | Tampilan Perhitungan Langkah Demi Langkah AIP pada Menu Kriteria & AHP | `DONE` | [017-tampilan-perhitungan-aip-di-menu-ahp.md](./017-tampilan-perhitungan-aip-di-menu-ahp.md) |
| `018` | Penyederhanaan Alur Geometric Mean → AHP → SAW & Migration Excel Kelompok 12 (3) | `DONE` | [018-alur-geomean-ahp-saw-dan-migration-excel.md](./018-alur-geomean-ahp-saw-dan-migration-excel.md) |
| `019` | Restrukturisasi Navigasi 7 Menu & Penyelarasan Beranda Sesuai Alur 4 Tahap Excel | `DONE` | [019-restrukturisasi-navigasi-dan-beranda-alur-terstruktur.md](./019-restrukturisasi-navigasi-dan-beranda-alur-terstruktur.md) |
| `020` | Penyesuaian Halaman Data Responden ke Format Kuesioner Murni (Tanpa AHP & CR Individu) | `DONE` | [020-penyesuaian-halaman-responden-kuesioner-murni.md](./020-penyesuaian-halaman-responden-kuesioner-murni.md) |
| `021` | Halaman Khusus Geometric Mean (Konversi Skala Saaty & Matriks Pairwise Agregasi) | `DONE` | [021-halaman-khusus-geometric-mean.md](./021-halaman-khusus-geometric-mean.md) |
| `022` | Penyesuaian Halaman Perhitungan AHP & Penambahan Tabel Perkalian Matriks (A × w) | `DONE` | [022-penyesuaian-halaman-perhitungan-ahp-dan-weighted-sum-matrix.md](./022-penyesuaian-halaman-perhitungan-ahp-dan-weighted-sum-matrix.md) |
| `023` | Penyelarasan Tautan Alur SAW, Evaluasi & Verifikasi Menyeluruh terhadap Excel (4) | `DONE` | [023-penyelarasan-saw-evaluasi-dan-verifikasi-akhir.md](./023-penyelarasan-saw-evaluasi-dan-verifikasi-akhir.md) |
| `024` | Perbaikan Tampilan Error Modal, Empty State SAW/Evaluasi, Presisi Header A×w, & Metadata Halaman | `DONE` | [024-perbaikan-modal-error-empty-state-dan-metadata-halaman.md](./024-perbaikan-modal-error-empty-state-dan-metadata-halaman.md) |
| `025` | Optimasi Database: Fast-Path Init, Paralelisasi Query, Keep-Alive Pool, & Server Cache | `DONE` | [025-optimasi-db-fast-init-paralel-query-dan-server-cache.md](./025-optimasi-db-fast-init-paralel-query-dan-server-cache.md) |
| `026` | Optimasi Frontend: Shared Client State Cache untuk Navigasi Antar-Menu Instan | `DONE` | [026-optimasi-frontend-shared-state-cache-navigasi-instan.md](./026-optimasi-frontend-shared-state-cache-navigasi-instan.md) |
| `027` | Pembaruan Data 30 Alternatif (A1–A30) Sesuai Excel `SPK - Kelompok 12.xlsx` | `DONE` | [027-update-data-alternatif-30-excel-terbaru.md](./027-update-data-alternatif-30-excel-terbaru.md) |
| `028` | Engine Perhitungan AHP → SAW per Individu & Penghapusan Geometric Mean | `DONE` | [028-engine-perhitungan-per-individu-hapus-geometric-mean.md](./028-engine-perhitungan-per-individu-hapus-geometric-mean.md) |
| `029` | Restrukturisasi Route ke `/admin/*` & Penghapusan Halaman Agregat | `DONE` | [029-restrukturisasi-route-admin-dan-hapus-halaman-agregat.md](./029-restrukturisasi-route-admin-dan-hapus-halaman-agregat.md) |
| `030` | Autentikasi Admin: Tabel `users`, Login/Logout, Session Cookie & Proteksi Route | `DONE` | [030-autentikasi-admin-tabel-users-dan-session.md](./030-autentikasi-admin-tabel-users-dan-session.md) |
| `031` | Manajemen Pengguna Admin (CRUD) & Ubah Password | `DONE` | [031-manajemen-pengguna-admin-dan-ubah-password.md](./031-manajemen-pengguna-admin-dan-ubah-password.md) |
| `032` | Halaman Responden & Detail Perhitungan AHP per Individu | `DONE` | [032-halaman-responden-dan-detail-ahp-per-individu.md](./032-halaman-responden-dan-detail-ahp-per-individu.md) |
| `033` | Detail SAW, Evaluasi & Analisis Sensitivitas per Individu | `DONE` | [033-detail-saw-evaluasi-sensitivitas-per-individu.md](./033-detail-saw-evaluasi-sensitivitas-per-individu.md) |
| `034` | API Publik untuk Sisi User & Dokumentasi Kontrak API | `DONE` | [034-api-publik-untuk-sisi-user-dan-dokumentasi-kontrak.md](./034-api-publik-untuk-sisi-user-dan-dokumentasi-kontrak.md) |
| `035` | QA Menyeluruh, Dokumentasi & Validasi Angka terhadap Excel per Individu | `IN_PROGRESS` | [035-qa-regresi-dokumentasi-dan-validasi-excel-per-individu.md](./035-qa-regresi-dokumentasi-dan-validasi-excel-per-individu.md) |
| `036` | Perbaikan Blocking Route (`Date.now()` Prerendering) pada `next dev` dengan Cache Components | `DONE` | [036-perbaikan-blocking-route-date-now-session-cache-components.md](./036-perbaikan-blocking-route-date-now-session-cache-components.md) |
| `037` | Pemindahan Kredensial Admin Sepenuhnya ke DB (`admin` / `admin123`) & Dukungan `.env` pada Skrip CLI | `DONE` | [037-kredensial-admin-db-saja-dan-dukungan-env.md](./037-kredensial-admin-db-saja-dan-dukungan-env.md) |
| `038` | Penyederhanaan Skala Saaty Menjadi Angka Ganjil (1, 3, 5, 7, 9) | `DONE` | [038-skala-saaty-ganjil-1-3-5-7-9.md](./038-skala-saaty-ganjil-1-3-5-7-9.md) |
| `039` | Diagnosis Pertanyaan Tidak Konsisten pada Form Modal Admin | `DONE` | [039-diagnosis-inkonsistensi-di-modal-admin.md](./039-diagnosis-inkonsistensi-di-modal-admin.md) |
| `040` | Hapus Tombol Reset Data Responden, Ringkasan Perbandingan Dashboard & Switcher Detail | `DONE` | [040-hapus-reset-upgrade-dashboard-dan-switcher-detail.md](./040-hapus-reset-upgrade-dashboard-dan-switcher-detail.md) |
| `041` | Penomoran Ulang Responden Dimulai dari R1 (Vano) dan R2 (budi) | `DONE` | [041-penomoran-responden-urut-r1-r2.md](./041-penomoran-responden-urut-r1-r2.md) |
| `042` | Penghapusan Kewajiban `SESSION_SECRET` di `.env` (Kunci Sesi Otomatis) | `DONE` | [042-hapus-kewajiban-session-secret-env.md](./042-hapus-kewajiban-session-secret-env.md) |

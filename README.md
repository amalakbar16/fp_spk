# SPK Pemilihan Smartphone Bagi Mahasiswa (AHP & SAW)

Aplikasi web **Sistem Pendukung Keputusan (SPK)** untuk pemilihan smartphone bagi mahasiswa menggunakan alur terstruktur **Responden → Geometric Mean → Perhitungan AHP → Perhitungan SAW** (mengacu pada `file tambahan/SPK - Kelompok 12.xlsx`).

## Struktur Menu Aplikasi
1. **Beranda** (`/`) — Ringkasan studi kasus, status konsistensi AHP, bobot prioritas, dan 5 besar rekomendasi.
2. **Responden** (`/responden`) — Pengelolaan data kuesioner responden AHP.
3. **Geometric Mean** (`/geometric-mean`) — Konversi skala Saaty dan agregasi matriks perbandingan berpasangan.
4. **Perhitungan AHP** (`/ahp`) — Matriks berpasangan, normalisasi bobot prioritas, dan uji konsistensi (`CR <= 0,10`).
5. **Data Alternatif** (`/alternatif`) — Pengelolaan data smartphone dan skor kamera otomatis.
6. **Perhitungan SAW** (`/saw`) — Tahapan matriks keputusan, normalisasi, nilai terbobot, hingga ranking akhir.
7. **Evaluasi & Sensitivitas** (`/evaluasi`) — Perbandingan peringkat teratas vs terbawah dan simulasi sensitivitas bobot.

## Persyaratan
- Node.js 20+ (terpasang v26)
- MySQL (Laragon) aktif pada `127.0.0.1:3306`

## Setup & Menjalankan Aplikasi

1. Salin `.env.example` ke `.env.local` jika belum ada, sesuaikan konfigurasi MySQL Laragon.
2. Jalankan migration & seed database awal (6 kriteria, 10 responden Excel, 30 alternatif):
   ```powershell
   npm run db:migrate:fresh
   npm run db:seed
   ```
   Atau jalankan migration inkremental / cek status migration:
   ```powershell
   npm run db:migrate
   npm run db:migrate:status
   ```
   Reset ulang tabel sekaligus seed dalam satu perintah:
   ```powershell
   npm run db:fresh
   ```
3. Jalankan server pengembangan:
   ```powershell
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Pengujian & Build
```powershell
npm test
npm run lint
npm run build
```

## Dokumentasi Ticketing
Seluruh rencana dan catatan perubahan proyek tersimpan di folder [`tickets/`](./tickets/README.md).

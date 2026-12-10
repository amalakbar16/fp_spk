# SPK Pemilihan Smartphone Bagi Mahasiswa (AHP & SAW per Individu)

Aplikasi web **Sistem Pendukung Keputusan (SPK)** pemilihan smartphone bagi mahasiswa berbasis **Next.js App Router** + **MySQL / TiDB Cloud** dengan metode **AHP → SAW per individu** (mengacu pada Jurnal Zulfahmi dan naskah panduan UAS).

## Arsitektur Halaman & API

### 1. Sisi Pengguna Publik
- `/` — Placeholder antarmuka pengguna publik (disediakan terpisah untuk dikerjakan di `src/app/page.tsx`).
- Panduan pengerjaan frontend user tersedia di [`docs/PANDUAN_FRONTEND_USER.md`](./docs/PANDUAN_FRONTEND_USER.md) dan kontrak REST API publik lengkap di [`docs/API_PUBLIK.md`](./docs/API_PUBLIK.md):
  - `GET /api/public/criteria`
  - `GET /api/public/alternatives`
  - `GET /api/public/questions`
  - `POST /api/public/ahp/check` (pengecekan konsistensi + diagnosis *rollback* `CR > 0,10`)
  - `POST /api/public/responses` (simpan responden `source = "public"` hanya bila `CR <= 0,10` & kembalikan ranking SAW)

### 2. Dashboard Admin (`/admin/*`, wajib login)
- `/admin/login` — Autentikasi pengelola admin (cookie HTTP-only bertanda tangan HMAC-SHA256).
- `/admin` — Ringkasan kriteria, alternatif, status konsistensi, distribusi rekomendasi #1 lintas responden, dan tabel perbandingan bobot AHP antar-responden.
- `/admin/kriteria` — Kelola 6 kriteria (`C1`–`C6`), atribut Cost/Benefit, satuan, dan deskripsi skala.
- `/admin/alternatif` — CRUD 30 alternatif smartphone + kalkulator skor kamera otomatis/manual.
- `/admin/responden` — Daftar responden konsisten, tambah/edit dengan uji CR & diagnosis inkonsistensi langsung, dan halaman detail `/admin/responden/[id]` (**AHP**, **SAW**, **Evaluasi & Sensitivitas**, switcher cepat antar-responden, plus tombol **Salin ke Excel** format TSV).
- `/admin/pengguna` & `/admin/akun` — CRUD akun admin (password hash `scrypt`) serta ubah password akun sendiri.

## Persyaratan
- Node.js 20+ (terpasang v26)
- Database MySQL (Laragon lokal atau TiDB Cloud)

## Setup & Menjalankan Aplikasi

1. Salin `.env.example` ke `.env` (atau `.env.local`), sesuaikan konfigurasi database serta atur `SESSION_SECRET` (kunci HMAC cookie sesi minimal 16 karakter).
2. Jalankan migration & seed database (`001`–`007`):
   ```powershell
   npm run db:migrate:status
   npm run db:migrate
   npm run db:seed
   ```
   Akun admin default yang di-seed ke tabel `users` saat kosong adalah username `admin` dan password `admin123` (disarankan menggantinya melalui menu `/admin/akun` setelah login).
   Atau reset penuh tabel sekaligus seed ulang (6 kriteria, 1 responden konsisten awal `R1 · Vano`, 30 alternatif, & 1 admin awal):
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
npx tsc --noEmit
npm run lint
npx next build --webpack
```

## Dokumentasi Ticketing
Seluruh rencana dan riwayat perubahan proyek tersimpan di folder [`tickets/`](./tickets/README.md).

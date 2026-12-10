# [029] Restrukturisasi Route ke `/admin/*` & Penghapusan Halaman Agregat

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `028`
- **Tujuan:** Menjadikan seluruh tampilan saat ini sebagai **dashboard admin** di bawah `/admin`, mengosongkan `/` untuk sisi user (dikerjakan teman, gaya mirip https://moto-decide.vercel.app/), dan membuang halaman yang berbasis agregasi.

## Struktur Menu Admin Baru
| Menu | Route | Isi |
| :--- | :--- | :--- |
| Dashboard | `/admin` | Ringkasan jumlah kriteria, alternatif, responden (konsisten / tidak), 5 responden terbaru + rekomendasi #1 masing-masing |
| Kriteria | `/admin/kriteria` | Daftar 6 kriteria + edit metadata (dipindah dari halaman AHP lama) |
| Alternatif | `/admin/alternatif` | CRUD 30 alternatif (halaman lama dipindah) |
| Responden | `/admin/responden` | Daftar + detail perhitungan per individu (Ticket `032`–`033`) |
| Pengguna | `/admin/pengguna` | CRUD akun admin (Ticket `031`) |

## Ruang Lingkup / Perubahan
1. Pakai route group / layout: `src/app/admin/layout.tsx` memuat `AppShell` (sidebar admin) + `SpkDataProvider`; `src/app/layout.tsx` root tidak lagi memuat sidebar.
2. Pindahkan `responden`, `alternatif` ke `src/app/admin/...`; buat `admin/page.tsx` (dashboard) dan `admin/kriteria/page.tsx`.
3. **Hapus** route & komponen: `/geometric-mean` (`GeometricMeanClient.tsx`), `/ahp` agregat (`AhpClient.tsx`), `/saw` agregat (`SawClient.tsx`), `/evaluasi` agregat (`EvaluationClient.tsx`). Komponen tampilan yang masih berguna (mis. `AhpCalculationView.tsx`) dipakai ulang di detail responden.
4. Pindahkan API pengelolaan ke `/api/admin/*` (criteria, alternatives, respondents, state); hapus `/api/ahp` agregat. API publik dibuat terpisah di Ticket `034`.
5. `src/app/page.tsx` (`/`) diganti halaman placeholder sederhana ("Halaman pengguna sedang dikembangkan" + tautan ke `/admin/login`).
6. `next.config.ts`: tambahkan `redirects` dari URL lama (`/responden`, `/alternatif`, `/ahp`, `/saw`, `/evaluasi`, `/geometric-mean`) ke route admin yang relevan.
7. Perbarui `metadata.title` tiap halaman admin dan `SpkDataProvider` agar memakai endpoint `/api/admin/*`.

> Baca dulu `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md` dan `layouts-and-pages` sebelum implementasi.

## File Terkait
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/admin/**`, `src/app/api/admin/**`, `src/components/AppShell.tsx`, `src/components/SpkDataProvider.tsx`, `next.config.ts`
- Dihapus: `src/app/{ahp,saw,evaluasi,geometric-mean}`, `src/components/{GeometricMeanClient,AhpClient,SawClient,EvaluationClient}.tsx`, `src/app/api/ahp/route.ts`

## Kriteria Selesai
- Sidebar admin hanya 5 menu di atas; `/` tidak memakai layout admin.
- `npx next build --webpack` lulus tanpa route lama.

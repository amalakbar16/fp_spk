# [026] Optimasi Frontend: Shared Client State Cache untuk Navigasi Antar-Menu Instan

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Referensi:** Bergantung/sinergi dengan `[025]` (Optimasi DB & Server Cache)
- **Tujuan:** Menghilangkan jeda loading ulang (*skeleton pulse* & fetch berulang ke server) setiap kali pengguna berpindah di antara 7 menu aplikasi dengan menyediakan shared client state (`SpkDataProvider`) yang menyimpan payload `SpkPayload` selama sesi navigasi dan otomatis melakukan sinkronisasi setelah operasi CRUD.

## Latar Belakang
Saat ini seluruh 7 halaman client (`OverviewClient`, `RespondentsClient`, `GeometricMeanClient`, `AhpClient`, `AlternativesClient`, `SawClient`, `EvaluationClient`) masing-masing melakukan `fetch("/api/spk", { cache: "no-store" })` (atau `/api/ahp/respondents` & `/api/alternatives`) secara mandiri setiap kali komponen di-mount. Akibatnya setiap perpindahan menu memicu skeleton loading dan request jaringan baru ke server/TiDB Cloud.

## Ruang Lingkup / Perubahan
1. **Shared Provider & Hook (`src/components/SpkDataProvider.tsx` *(baru)* & `src/components/AppShell.tsx`):**
   - Membuat `SpkDataProvider` dan hook `useSpkData()` yang menyimpan `data: SpkPayload | null`, `loading`, `refreshing`, `error`, serta fungsi `refreshSpk()` di level layout (`AppShell`).
   - Melakukan inisialisasi `GET /api/spk` sekali saat aplikasi pertama kali dibuka, lalu membagikan datanya ke seluruh halaman turunan sehingga pindah menu terasa instan (**0 ms** tanpa skeleton ulang).
   - Mendukung opsi *silent background refresh* atau invalidasi paksa lewat `refreshSpk()` setiap kali terjadi mutasi (`POST`/`PUT`/`DELETE`).
2. **Integrasi ke Seluruh 7 Halaman Client:**
   - `OverviewClient.tsx`, `GeometricMeanClient.tsx`, `SawClient.tsx`, `EvaluationClient.tsx`: langsung membaca `data`, `loading`, `error` dari `useSpkData()` tanpa fetch ulang per mount.
   - `AhpClient.tsx`: membaca `data` dari `useSpkData()` dan memanggil `refreshSpk()` setelah `Edit Kriteria` (`PUT /api/criteria`) berhasil.
   - `RespondentsClient.tsx`: memanfaatkan `data` (`criteria`, `respondents`) dari `useSpkData()` + helper kode berikutnya (`R...`) tanpa fetch terpisah pada mount awal, lalu memanggil `refreshSpk()` setelah `Tambah`, `Edit`, `Hapus`, atau `Reset 10 Responden`.
   - `AlternativesClient.tsx`: memanfaatkan `data` (`alternatives`) dari `useSpkData()` + helper kode berikutnya (`A...`) tanpa fetch terpisah pada mount awal, lalu memanggil `refreshSpk()` setelah `Tambah`, `Edit`, atau `Hapus Alternatif`.
3. **Kompatibilitas Helper Client (`src/lib/codes.ts` atau helper murni tanpa import `mysql2`):**
   - Memastikan helper `computeNextAlternativeCode` & `computeNextRespondentCode` (atau salinan helper ringan client-safe) dapat dipakai di komponen client tanpa menarik modul server (`mysql2` / `node:fs`) ke bundle browser.

## File Terkait
- `src/lib/codes.ts` *(baru)*
- `src/lib/spk-repository.ts`
- `src/components/SpkDataProvider.tsx` *(baru)*
- `src/components/AppShell.tsx`
- `src/components/OverviewClient.tsx`
- `src/components/RespondentsClient.tsx`
- `src/components/GeometricMeanClient.tsx`
- `src/components/AhpClient.tsx`
- `src/components/AlternativesClient.tsx`
- `src/components/SawClient.tsx`
- `src/components/EvaluationClient.tsx`

## Verifikasi
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint` (`eslint`): lulus (`0` error, `0` warning).
- `npm test`: **7/7** unit test lulus.
- `npx next build --webpack`: lulus (`15/15` route terkompilasi; tidak ada modul server `mysql2`/`node:fs` terbawa ke client bundle).
- Uji live server (`next start -p 3199`): seluruh 7 halaman (`/`, `/responden`, `/geometric-mean`, `/ahp`, `/alternatif`, `/saw`, `/evaluasi`) mengembalikan HTTP `200`.

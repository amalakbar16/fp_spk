# [025] Optimasi Database: Fast-Path Init, Paralelisasi Query, Keep-Alive Pool, & Server Cache

- **Status:** `DONE`
- **Tanggal:** 2026-12-03
- **Tujuan:** Mengurangi latensi cold start (`~3,2 detik`) dan waktu eksekusi `/api/spk` (`~334 ms`) saat terhubung ke TiDB Cloud maupun MySQL dengan menghilangkan cek migration berulang pada runtime normal, memparalelkan seluruh query baca, mengaktifkan TCP keep-alive pada pool koneksi, serta menambahkan cache memori sisi server yang otomatis ter-invalidate saat ada mutasi data.

## Latar Belakang (Hasil Pengukuran)
Berdasarkan benchmark langsung terhadap database aktif TiDB Cloud (`gateway01.ap-northeast-1.prod.aws.tidbcloud.com`):
1. `ensureDatabaseInitialized()` pada `src/lib/seed.ts` memanggil `runMigrations()` secara penuh setiap kali server/worker dingin, membuka **2 koneksi TLS terpisah** (`createDirectConnection`) dan menjalankan 5–7 query berurutan (~**2.136 ms**).
2. `getFullSpkState()` pada `src/lib/spk-repository.ts` menjalankan query secara bertahap (3 ronde sequential RTT ~131 ms ke Tokyo → **~354 ms** per request).
3. Setiap kunjungan berulang ke `/api/spk` tetap menembak TiDB Cloud meskipun tidak ada perubahan data.

## Ruang Lingkup / Perubahan
1. **Fast-Path `ensureDatabaseInitialized()` (`src/lib/seed.ts`):**
   - Pada runtime normal (`createTablesAndSeed(false)`), lakukan **1 kali query ringan** lewat `getPool()` (contoh: memeriksa jumlah baris `criteria`, `alternatives`, dan `ahp_respondents` sekaligus dalam 1 query).
   - Jika seluruh tabel ada dan sudah terisi (`> 0`), langsung lewati `runMigrations()` (hemat 2 koneksi TLS + 5 query awal).
   - Hanya jalankan `runMigrations()` + seeding penuh jika terjadi error tabel/database belum ada (`ER_NO_SUCH_TABLE` / `ER_BAD_DB_ERROR`) atau salah satu tabel masih kosong.
   - Tetap pertahankan perilaku penuh untuk `resetAndSeedDatabase()` dan seluruh CLI migration (`db:migrate`, `db:migrate:status`, `db:migrate:fresh`, `db:seed`).
2. **Paralelisasi Query & Optimasi Pool (`src/lib/spk-repository.ts`, `src/lib/db.ts`):**
   - Pada `getFullSpkState()`, jalankan seluruh 4 query baca (`criteria`, `alternatives`, `ahp_respondents`, `ahp_respondent_comparisons`) secara **paralel dalam 1 batch `Promise.all(...)`** melalui `getPool()`.
   - Pada `getAllAhpRespondents()`, paralelkan query `ahp_respondents` dan `ahp_respondent_comparisons` dengan `Promise.all(...)`.
   - Aktifkan `enableKeepAlive: true` (serta `keepAliveInitialDelay: 10000`) pada `getPool()` di `src/lib/db.ts` agar koneksi TLS yang hangat tidak cepat terputus.
3. **Server-Side In-Memory Cache & Auto-Invalidation (`src/lib/spk-repository.ts`):**
   - Simpan hasil `getFullSpkState()` pada cache `globalThis` dengan TTL singkat (misal `30 detik`) dan dukungan `invalidateSpkCache()`.
   - Panggil `invalidateSpkCache()` secara otomatis pada setiap fungsi mutasi (`updateCriterion`, `createAlternative`, `updateAlternative`, `deleteAlternative`, `createAhpRespondent`, `updateAhpRespondent`, `deleteAhpRespondent`, `resetAhpRespondents`) agar perubahan data langsung terlihat instan pada request berikutnya.

## File Terkait
- `src/lib/db.ts`
- `src/lib/seed.ts`
- `src/lib/spk-repository.ts`

## Verifikasi & Hasil Benchmark
- `npx tsc --noEmit`: lulus (`0` error).
- `npm run lint` (`eslint`): lulus (`0` error, `0` warning).
- `npm test` (`node --test tests/*.test.ts`): **7/7** unit test lulus.
- `npx next build --webpack`: lulus (`15/15` route terkompilasi).
- Benchmark terhadap TiDB Cloud sebelum vs sesudah optimasi:
  - `ensureDatabaseInitialized()` cold: `2.136 ms` → **`819 ms`**.
  - `GET /api/spk` pertama kali (`next start`): `3.207 ms` → **`1.561 ms`**.
  - `GET /api/spk` ke-2 & ke-3 (server cache hit): `334 ms` & `332 ms` → **`13 ms` & `12 ms`** (`getFullSpkState` cached: **`0.02 ms`**).
- Uji invalidasi cache mutasi live server (`next start -p 3199`): `POST` responden (`10 → 11`) → `DELETE` (`11 → 10`) dan `POST` alternatif (`20 → 21`) → `DELETE` (`21 → 20`) langsung memperbarui `/api/spk` tanpa data basi (`CR = 0.055146`).

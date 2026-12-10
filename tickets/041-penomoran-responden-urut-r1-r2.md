# [041] Penomoran Ulang Responden Dimulai dari R1 (Vano) dan R2 (budi)

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Tujuan:** Mengurutkan penomoran kode responden di database dan seed awal dari `R1` agar tidak meloncat langsung ke `R7`, yaitu `R1 · Vano` dan `R2 · budi`, sehingga responden berikutnya otomatis menjadi `R3`.

## Ruang Lingkup / Perubahan
1. **Database (`ahp_respondents`)**:
   - Memperbarui `code` milik `Vano` (`id = 180001`) dari `R7` menjadi `R1`.
   - Memperbarui `code` milik `budi` (`id = 210001`) dari `R8` menjadi `R2`.
2. **Seed Data & UI**:
   - Memperbarui `SEED_AHP_RESPONDENTS` di `src/lib/seed-data.ts` (`Vano` menjadi `R1`).
   - Memperbarui placeholder pencarian di `src/components/RespondentsClient.tsx` menjadi `Cari kode (R1)...`.
3. **Unit Test**:
   - Memperbarui asersi dan label test pada `tests/spk-engine.test.ts` dan `tests/consistency-diagnosis.test.ts` agar mengikuti kode `R1` untuk `Vano`.

## File Terkait
- `src/lib/seed-data.ts`
- `src/components/RespondentsClient.tsx`
- `tests/spk-engine.test.ts`
- `tests/consistency-diagnosis.test.ts`

## Verifikasi
- Query database langsung memastikan tabel `ahp_respondents` terbarui menjadi `R1 · Vano` (`id = 180001`) dan `R2 · budi` (`id = 210001`).
- `npx tsc --noEmit`, `npm run lint` (`0` error, `0` warning), `npm test` (`14/14` unit test lulus), dan `npx next build --webpack` (`25/25` route) lulus setelah perubahan terakhir.
- Uji live `GET /api/admin/respondents` (`next start -p 3199`) → `200`, mengembalikan `['R1:Vano (CR=0.0996)', 'R2:budi (CR=0.0935)']` dan `nextCode: 'R3'`.

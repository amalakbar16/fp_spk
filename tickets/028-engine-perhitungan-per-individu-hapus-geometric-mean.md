# [028] Engine Perhitungan AHP → SAW per Individu & Penghapusan Geometric Mean

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Referensi:** Jurnal Zulfahmi (AHP & SAW per konsumen, Tabel 1 & Tabel 3), hasil konsultasi dosen, `file tambahan/Naskah UAS FP SPK D 2026.pdf` (Bagian C: CR ≤ 0,10)
- **Tujuan:** Mengganti model perhitungan kelompok (Geometric Mean → AHP → SAW) menjadi **per responden**: setiap responden punya matriks perbandingan, bobot AHP, uji konsistensi, dan ranking SAW sendiri. Tidak ada agregasi/rekap gabungan antar-responden, dan responden yang tidak konsisten (`CR > 0,10`) dihapus dari database serta ditolak saat penyimpanan baru.

## Alur Baru (per responden)
```
Jawaban kuesioner (15 pasang) → Matriks pairwise 6×6 → Normalisasi & bobot prioritas (w)
→ Uji konsistensi (A×w, λmaks, CI, CR) → [CR ≤ 0,10] → SAW dengan w responden → Ranking
```

## Ruang Lingkup / Perubahan
1. **`src/lib/ahp.ts`**
   - Hapus `computeGeometricMeanMatrix` dan `computeGroupGeometricAhp`.
   - Pertahankan `computeAhp`, `buildMatrixFromUpperPairs`, `closestSaatyValue`, `SAATY_*`.
2. **Modul baru `src/lib/respondent-result.ts`** (atau nama setara)
   - `computeRespondentResult(respondent, criteria, alternatives)` → `{ ahp, isConsistent, saw | null }`.
   - SAW **hanya dihitung jika CR ≤ 0,10**; jika tidak konsisten, `saw = null` beserta alasannya.
3. **`src/lib/types.ts`**: tipe `RespondentResult`; hapus tipe/field hasil agregasi (group/geomean).
4. **`src/lib/spk-repository.ts` – `getFullSpkState`**
   - Ganti hasil agregasi dengan daftar hasil per responden (atau sediakan `getRespondentResult(id)`).
   - Pertahankan cache 30 detik + invalidasi mutasi dari Ticket `025`.
5. **Pembersihan data lama & validasi simpan responden**:
   - **Hapus seluruh responden tidak konsisten (`CR > 0,10`)** yang ada di database live (`ahp_respondents` + `ahp_respondent_comparisons`) serta di `SEED_AHP_RESPONDENTS` (`src/lib/seed-data.ts`), sehingga database dan seed hanya berisi responden yang konsisten (tersisa `R7 · Vano`, `CR = 0,0996`).
   - Validasi `createAhpRespondent` / `updateAhpRespondent`: tolak jika CR > 0,10 dengan pesan error yang menyebut nilai CR (aturan sama untuk admin & API publik).
6. **`src/lib/sensitivity.ts`**: menerima bobot milik satu responden (bukan bobot kelompok).
7. **Unit test `tests/spk-engine.test.ts`**
   - Hapus asersi Geometric Mean & ranking kelompok (`#1 A22 = 0.9284967`).
   - Pastikan seluruh responden di `SEED_AHP_RESPONDENTS` konsisten (`CR <= 0,10`), tambah asersi per responden (bobot, CR, ranking) pada seed konsisten + fixture tambahan. Angka acuan final dari Excel menyusul (lihat Ticket `035`).

## File Terkait
- `src/lib/ahp.ts`, `src/lib/respondent-result.ts` (baru), `src/lib/types.ts`, `src/lib/seed-data.ts`, `src/lib/spk-repository.ts`, `src/lib/sensitivity.ts`, `tests/spk-engine.test.ts`

## Kriteria Selesai
- Tidak ada lagi referensi `GeometricMean`/`computeGroupGeometricAhp` di `src/`.
- Database live & `SEED_AHP_RESPONDENTS` hanya berisi responden konsisten (`CR <= 0,10`).
- `npx tsc --noEmit`, `npm run lint`, `npm test` lulus.

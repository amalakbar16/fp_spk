# [033] Detail SAW, Evaluasi & Analisis Sensitivitas per Individu

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `032`
- **Referensi:** `Naskah UAS FP SPK D 2026.pdf` Bagian D.2 (tahapan perhitungan dapat ditelusuri) & Bagian E (Evaluasi Hasil Keputusan, bobot rubrik 20%)
- **Tujuan:** Melengkapi halaman detail responden dengan perankingan SAW menggunakan bobot responden tersebut, beserta evaluasi yang diwajibkan naskah UAS.

> Catatan keputusan: menu Evaluasi & Sensitivitas **tidak dihapus**, tetapi dipindah menjadi bagian dari detail tiap responden, karena naskah UAS Bagian E mewajibkan analisis ranking, kontribusi kriteria, dan sensitivitas.

## Ruang Lingkup / Perubahan (lanjutan halaman `/admin/responden/[id]`)
5. **Perhitungan SAW** (hanya jika CR ≤ 0,10; jika tidak, tampilkan pesan "Bobot tidak konsisten, SAW tidak dihitung"):
   - Matriks keputusan (30 alternatif × 6 kriteria, termasuk skor kamera).
   - Normalisasi (benefit: x/max, cost: min/x).
   - Nilai preferensi `Vi = Σ wj·rij` dan tabel ranking.
6. **Evaluasi hasil keputusan**:
   - Analisis peringkat tertinggi & terendah berdasarkan nilai tiap kriteria.
   - Kontribusi kriteria (`wj·rij`) untuk alternatif peringkat atas.
   - Analisis sensitivitas: ubah bobot satu kriteria (total bobot tetap 1) dan tampilkan perubahan ranking, memakai bobot responden ini.
7. "Salin ke Excel" untuk matriks normalisasi & tabel `Vi`.
8. Navigasi dalam halaman detail berupa tab/anchor sederhana: `AHP · SAW · Evaluasi` agar tetap minimalis.

## File Terkait
- `src/components/RespondentDetailClient.tsx`, `src/components/SawCalculationView.tsx` (baru, dari isi `SawClient` lama), `src/components/EvaluationView.tsx` (baru, dari isi `EvaluationClient` lama), `src/lib/sensitivity.ts`

## Kriteria Selesai
- Ranking di detail sama dengan output `computeRespondentResult` untuk responden yang sama.
- Responden tidak konsisten tidak menampilkan ranking/evaluasi.
- `tsc`, `lint`, `test`, `next build --webpack` lulus.

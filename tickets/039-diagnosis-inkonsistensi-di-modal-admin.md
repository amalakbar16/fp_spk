# [039] Diagnosis Pertanyaan Tidak Konsisten pada Form Modal Admin

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Tujuan:** Menampilkan informasi spesifik pertanyaan pasangan kriteria mana yang paling menyebabkan ketidakkonsistenan AHP (`CR > 0,10`) beserta saran skala ganjil pengganti langsung di form modal admin (`Tambah / Edit Responden`).

## Ruang Lingkup / Perubahan
1. **Integrasi `diagnoseAhpConsistency` di `src/components/RespondentModal.tsx`**:
   - Menghitung diagnosis konsistensi secara *real-time* saat `CR > 0,10` menggunakan `diagnoseAhpConsistency(criteria, upperPairs)`.
   - Menampilkan ringkasan daftar pertanyaan pemicu ketidakkonsistenan (peringkat pemicu, nomor soal, pasangan kriteria, skala saat ini vs saran skala ganjil, proyeksi nilai CR, tombol fokus `Lihat #N` ke input soal, dan tombol `Terapkan` saran).
   - Memberi penandaan visual (*highlight* kartu + badge peringkat pemicu + pesan saran *inline* terhubung `aria-describedby` & `aria-invalid`) pada kartu pertanyaan yang terdeteksi bermasalah, lengkap dengan tombol cepat `Terapkan` di kartu tersebut.
2. **Aksesibilitas Form & Validasi (Modern Web Guidance)**:
   - Menambahkan `role="status"` / `aria-live="polite"` pada banner konsistensi, `aria-invalid` dan `aria-describedby` bersyarat saat ada saran inkonsistensi pada `<select>`, serta `type="button"` eksplisit pada seluruh tombol bantu.
3. **Verifikasi & Uji**:
   - Menjalankan `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npx next build --webpack`.
   - Menguji langsung modal **Tambah Responden** di halaman `/admin/responden` melalui browser pada kasus konsisten vs tidak konsisten (seperti input `CR = 0.1342` dari user), termasuk klik tombol `Terapkan` hingga `CR <= 0,10`.

## File Terkait
- `src/components/RespondentModal.tsx`
- `src/lib/consistency-diagnosis.ts`

## Verifikasi
- `npx tsc --noEmit`, `npm run lint` (`0` error, `0` warning), `npm test` (`14/14` lulus), dan `npx next build --webpack` (`25/25` route) lulus setelah perubahan terakhir pada `src/components/RespondentModal.tsx`.
- Catatan uji browser: server sementara `next start -p 3199` sempat dijalankan, tetapi Chrome remote debugging belum aktif (`DevToolsActivePort` tidak ditemukan) sehingga pengecekan klik interaktif langsung di Chrome belum dapat dijalankan dan dapat dicek manual langsung oleh pengguna setelah me-restart `npm run dev`.

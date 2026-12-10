# [034] API Publik untuk Sisi User & Dokumentasi Kontrak API

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `028`
- **Tujuan:** Menyediakan API tanpa login yang siap dipakai teman untuk membangun sisi user (alur kuesioner → cek konsistensi + rollback → rekomendasi, seperti https://moto-decide.vercel.app/). Tampilan user **tidak** termasuk ticket ini.

## Endpoint
| Method | Path | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/public/criteria` | 6 kriteria (kode, nama, jenis benefit/cost, deskripsi) |
| `GET` | `/api/public/alternatives` | Data alternatif untuk ditampilkan |
| `GET` | `/api/public/questions` | 15 pasangan pertanyaan perbandingan kriteria (urutan & label kuesioner) + opsi skala |
| `POST` | `/api/public/ahp/check` | Hitung bobot & CR **tanpa menyimpan**. Jika CR > 0,10 kembalikan daftar pertanyaan paling tidak konsisten + alasan + saran nilai |
| `POST` | `/api/public/responses` | Simpan sebagai responden baru (`source = public`) **hanya jika CR ≤ 0,10**, lalu kembalikan bobot, CR, dan ranking SAW. CR > 0,10 → `422` dengan data diagnosis yang sama seperti `/check` |

## Ruang Lingkup / Perubahan
1. **Helper diagnosis konsistensi** `src/lib/consistency-diagnosis.ts`: untuk tiap pasangan (i, j) hitung selisih jawaban `aij` terhadap nilai konsisten `wi/wj`; urutkan dari deviasi terbesar; saran nilai = `closestSaatyValue(wi/wj)`; alasan berbentuk teks siap tampil (mis. "Anda menilai RAM jauh lebih penting dari Harga, tetapi jawaban lain menunjukkan sebaliknya"). Logika ini dipakai oleh `/check` dan `/responses` supaya teman tinggal menampilkan rollback.
2. Validasi body: nama responden (wajib, ≤ 100 karakter), tepat 15 jawaban dengan nilai skala Saaty yang valid (`1/9`–`9`).
3. Batasan sederhana anti-spam pada `POST /responses` (mis. limit per IP per menit di memori) dan penanganan error konsisten via `api-error.ts`.
4. Respons tidak membocorkan data responden lain.
5. **Dokumentasi** `docs/API_PUBLIK.md`: contoh request/response JSON setiap endpoint, kode status (`200`, `201`, `400`, `422`, `429`), arti field, dan alur rekomendasi yang disarankan untuk sisi user.

## File Terkait
- `src/app/api/public/**/route.ts`, `src/lib/consistency-diagnosis.ts`, `src/lib/spk-repository.ts`, `docs/API_PUBLIK.md`, `tests/consistency-diagnosis.test.ts`

## Kriteria Selesai
- Unit test: jawaban konsisten → CR ≤ 0,10 dan `diagnosis` kosong; jawaban tidak konsisten → pasangan penyebab berada di urutan teratas dan saran nilai menurunkan CR.
- Uji live: `POST /api/public/responses` konsisten → `201` & muncul di `/admin/responden` (sumber `Publik`); tidak konsisten → `422`, tidak tersimpan.
- `tsc`, `lint`, `test`, `next build --webpack` lulus.

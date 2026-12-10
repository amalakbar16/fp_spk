# [031] Manajemen Pengguna Admin (CRUD) & Ubah Password

- **Status:** `DONE`
- **Tanggal:** 2026-12-09
- **Bergantung pada:** `030`
- **Referensi:** Jurnal Zulfahmi (Tabel 6: menu user, cari, tambah, ubah, hapus, ubah password)
- **Tujuan:** Admin dapat mengelola akun admin lain dan mengganti password sendiri.

## Ruang Lingkup / Perubahan
1. **Halaman `/admin/pengguna`**: tabel (username, nama, dibuat), kolom pencarian, tombol Tambah / Ubah / Hapus (modal, gaya sama dengan modal alternatif).
2. **API** `/api/admin/users` (`GET`, `POST`) dan `/api/admin/users/[id]` (`PUT`, `DELETE`), semuanya wajib `requireAdminApi()`.
   - Validasi: username unik, 3–50 karakter; password minimal 8 karakter; password hanya diganti bila diisi saat edit.
   - Tidak boleh menghapus akun sendiri dan tidak boleh menghapus admin terakhir.
   - `password_hash` tidak pernah dikirim ke client.
3. **Ubah password** (`/admin/akun` atau modal dari sidebar): input password lama, password baru, konfirmasi; verifikasi password lama.

## File Terkait
- `src/app/admin/pengguna/page.tsx`, `src/components/UsersClient.tsx`, `src/app/admin/akun/page.tsx`, `src/app/api/admin/users/route.ts`, `src/app/api/admin/users/[id]/route.ts`, `src/app/api/admin/account/password/route.ts`, `src/lib/user-repository.ts`

## Kriteria Selesai
- Skenario uji black box Tabel 6 jurnal (login, cari, tambah, ubah, hapus user, ubah password, logout) berjalan sesuai.
- `tsc`, `lint`, `test`, `next build --webpack` lulus.

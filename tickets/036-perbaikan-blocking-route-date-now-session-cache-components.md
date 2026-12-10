# [036] Perbaikan Blocking Route (`Date.now()` Prerendering) pada `next dev` dengan Cache Components

- **Status:** `DONE`
- **Tanggal:** 2026-12-10
- **Temuan:** Error Dev Overlay `Route "/admin/login": Next.js encountered the unstable value Date.now() while prerendering` pada `src/lib/session-token.ts` (`verifySignedSessionToken`) saat `next dev` menjalankan validasi `Cache Components` + `Partial Prefetching`.
- **Akar Masalah:**
  1. Pada mode `cacheComponents: true` + `partialPrefetching: true`, `next dev` memvalidasi *staged runtime shell* (`ShellRuntime` / `PrefetchRuntime`) di mana `cookies()` dapat selesai, namun pemanggilan `Date.now()` sebelum tahap *dynamic* masih dilarang (`SyncIOMode.AllowedInDynamic`).
  2. Default parameter `nowMs = Date.now()` pada `verifySignedSessionToken()` mengevaluasi `Date.now()` secara langsung bahkan saat cookie sesi kosong (`undefined`), serta ketika token diverifikasi saat *runtime prefetch*.
- **Solusi:**
  1. **`src/lib/session-token.ts`**: Hapus default parameter `= Date.now()` pada `createSignedSessionToken` dan `verifySignedSessionToken`; hitung `nowMs ?? Date.now()` hanya setelah token, format, dan tanda tangan HMAC tervalidasi.
  2. **`src/lib/dal.ts` & `src/app/admin/(auth)/login/page.tsx`**: Tambahkan `getAdminSessionForRender()` yang memanggil `await connection()` dari `next/server` sebelum `getCurrentAdmin()`, sehingga pembacaan sesi & waktu pada Server Component di dalam `<Suspense>` selalu masuk tahap *Dynamic* request-time tanpa memicu error *Blocking Route*.

## File Terkait
- `src/lib/session-token.ts`
- `src/lib/dal.ts`
- `src/app/admin/(auth)/login/page.tsx`

## Verifikasi
- Uji langsung pada `next dev` (`localhost:3000`) untuk `/`, `/admin/login` (termasuk header `RSC` + `Next-Router-Prefetch`), login `POST /api/auth/login`, `/admin`, `/admin/kriteria`, `/admin/alternatif`, `/admin/responden`, `/admin/responden/7`, dan `/admin/pengguna`: seluruhnya HTTP `200`/`307` tanpa error baru di `.next/dev/logs/next-development.log`.
- `npx tsc --noEmit`, `npm run lint`, `npm test` (14/14 lulus), dan `npx next build --webpack` lulus.

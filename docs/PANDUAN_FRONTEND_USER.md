# Panduan Pengembangan Frontend Sisi User (`/`)

Dokumen ini menjadi pegangan untuk mengerjakan **halaman pengguna publik** di dalam repositori yang sama (`/`), agar langsung terhubung dengan backend **AHP → SAW per individu** dan tidak berbenturan dengan modul Admin.

> Referensi teknis lengkap kontrak JSON setiap endpoint tersedia di [`docs/API_PUBLIK.md`](./API_PUBLIK.md).

---

## 1. Pembagian Area Kerja & Batasan Repo

### Area yang Dikerjakan (Sisi User)
- **Halaman utama (`/`):** [`src/app/page.tsx`](../src/app/page.tsx) (saat ini masih berisi *placeholder*).
- **Komponen UI User (disarankan):** buat folder khusus seperti `src/components/public/` agar komponen user rapi dan terpisah dari komponen admin.

### Area yang Tidak Perlu Diubah
Agar panel admin dan mesin perhitungan tetap stabil, hindari mengubah file berikut tanpa diskusi terlebih dahulu:
- `src/app/admin/**` dan `src/app/api/admin/**` — Halaman & API khusus Admin.
- `src/app/api/auth/**` — Login/logout admin.
- `src/app/api/public/**` — Endpoint publik yang sudah siap dikonsumsi halaman user.
- `src/proxy.ts` — Proteksi akses (`/admin/*` dan `/api/admin/*`). Rute `/` dan `/api/public/*` sudah terbuka tanpa login.
- `src/lib/**` — Engine AHP, SAW, diagnosis konsistensi, repository DB, dan migrasi.

---

## 2. Stack & Aturan Teknis Repo Ini

- **Framework:** Next.js `16.4.6` (App Router) dengan `cacheComponents: true` dan `partialPrefetching: true` di `next.config.ts`.
- **UI & Bahasa:** React `19.3.0`, TypeScript, Tailwind CSS `v4.3.3`, dan ikon `lucide-react` (sudah terpasang di `package.json`).
- **Catatan Next.js 16:**
  - Komponen interaktif user (state wizard, event klik, `fetch` ke `/api/public/*`) wajib memakai direktif `"use client"` di file komponennya (`src/components/public/...`), lalu di-render dari `src/app/page.tsx`.
  - Jika suatu komponen client menggunakan `useSearchParams()`, bungkus dengan `<Suspense>`.
  - Gunakan link/navigasi standar; jangan menaruh kredensial database di kode frontend atau `.env` ke Git.

---

## 3. Setup Menjalankan Proyek di Lokal

1. Install dependensi:
   ```powershell
   npm install
   ```
2. Siapkan environment variable:
   - Salin `.env.example` menjadi `.env` (atau `.env.local`), lalu isi kredensial database MySQL / TiDB (tidak perlu mengatur `SESSION_SECRET`).
3. *(Jika memakai database lokal baru)* jalankan migrasi & seed awal:
   ```powershell
   npm run db:migrate
   npm run db:seed
   ```
4. Jalankan development server:
   ```powershell
   npm run dev
   ```
   Buka `http://localhost:3000`.
5. Sebelum *push* perubahan, jalankan pemeriksaan berikut:
   ```powershell
   npx tsc --noEmit
   npm run lint
   npx next build --webpack
   ```
   *(Gunakan flag `--webpack` saat menjalankan `next build`.)*

---

## 4. Aturan Metode SPK (Wajib Dipahami untuk UI)

1. **Perhitungan per Individu (Tanpa Geometric Mean):**
   - Tidak ada rata-rata bobot kelompok antar-responden.
   - Setiap user yang mengisi kuesioner akan dihitung bobot AHP pribadinya → diuji konsistensinya (`CR <= 0,10`) → dihitung ranking 30 smartphone dengan SAW khusus untuk preferensi user tersebut.
2. **Skala Saaty Hanya 9 Opsi Ganjil (+ Resiprokal):**
   - Pilihan skala yang valid hanya **`9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9`**.
   - Nilai genap (`2, 4, 6, 8` dan resiprokalnya) akan ditolak backend dengan HTTP `400`.
   - Selalu gunakan daftar `scaleOptions` dari `GET /api/public/questions` supaya nilainya persis sama dengan validasi server.
3. **Arti Nilai Perbandingan (`key = "C1:C2"`):**
   - `> 1` (`3, 5, 7, 9`) → `firstCriterion` (kriteria pertama) lebih diprioritaskan.
   - `1` → kedua kriteria sama penting.
   - `< 1` (`1/3, 1/5, 1/7, 1/9`) → `secondCriterion` (kriteria kedua) lebih diprioritaskan.
   - **Saran UX:** Jangan tampilkan angka pecahan mentah seperti `0.333333` ke pengguna awam. Ubah menjadi kontrol visual (misalnya kartu pilih kiri/tengah/kanan atau tombol skala intensitas `1 - 3 - 5 - 7 - 9`) yang di belakang layar mengirim `opt.value`.
4. **Wajib Konsisten (`CR <= 0,10`):**
   - Backend tidak menyimpan responden yang `CR > 0,10`.
   - Sebagai gantinya, backend mengirim `diagnosis[]` berisi maksimal 5 pertanyaan yang paling memicu ketidakkonsistenan beserta saran perbaikannya untuk fitur **rollback**.

---

## 5. Daftar Endpoint Publik (`/api/public/*`)

Semua endpoint berada di origin yang sama, cukup panggil menggunakan path relatif (mis. `fetch("/api/public/questions")`):

| Endpoint | Method | Fungsi Utama |
| :--- | :--- | :--- |
| `/api/public/questions` | `GET` | Ambil 15 pertanyaan berpasangan (`C1:C2` .. `C5:C6`) dan 9 opsi skala ganjil Saaty. |
| `/api/public/criteria` | `GET` | Ambil 6 definisi kriteria (`C1`–`C6`), tipe `cost`/`benefit`, satuan, dan deskripsi skala. |
| `/api/public/alternatives` | `GET` | Ambil daftar 30+ smartphone beserta spesifikasi lengkap (harga, skor prosesor, RAM, storage, baterai, detail kamera) untuk kartu hasil/perbandingan. |
| `/api/public/ahp/check` | `POST` | Uji bobot AHP & `CR` **tanpa menyimpan ke DB**. Mengembalikan `diagnosis[]` bila `CR > 0,10`. |
| `/api/public/responses` | `POST` | Validasi, uji konsistensi, simpan responden (`source = "public"`), dan kembalikan bobot AHP + ranking SAW lengkap (`201 Created`). |

---

## 6. Alur UI yang Disarankan & Contoh Integrasi

Alur ideal halaman user (mirip gaya kuesioner interaktif bertahap):

```text
[1. Landing & Identitas]
   Nama (wajib, unik 2-100 karakter) + Peran (opsional, default "Mahasiswa Aktif")
         │
         ▼
[2. Wizard 15 Pertanyaan Berpasangan]  <── GET /api/public/questions
   User menjawab C1:C2 .. C5:C6 memakai 9 opsi skala ganjil
         │
         ▼
[3. Cek Konsistensi]                   ──> POST /api/public/ahp/check
   ├── isConsistent === false (CR > 0,10)
   │      └── Tampilkan Layar Rollback memakai `diagnosis[]`
   │          (tampilkan `reason`, nilai saat ini, proyeksi CR, & tombol "Gunakan Saran")
   │          Ulangi cek sampai `isConsistent === true`
   │
   └── isConsistent === true (CR <= 0,10)
         │
         ▼
[4. Simpan & Hasil Rekomendasi]        ──> POST /api/public/responses
   ├── 201 Created → Tampilkan Top 1-3 Smartphone, tabel ranking SAW lengkap,
   │                 & grafik/tabel bobot prioritas kriteria (`ahp.criteriaWeights`)
   └── Tangani error: 400 (input tidak valid), 409 (nama sudah terpakai),
                      422 (CR > 0,10 + diagnosis[]), 429 (terlalu banyak submit)
```

### Contoh TypeScript Type & Pemanggilan API

```ts
export interface QuestionItem {
  no: number;
  key: string; // contoh: "C1:C2"
  firstCriterion: { code: string; name: string; unit: string };
  secondCriterion: { code: string; name: string; unit: string };
  prompt: string;
}

export interface ScaleOption {
  value: number; // 9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9
  saatyLabel: string;
  label: string;
  questionnaireLabel: string;
}

export interface DiagnosisItem {
  questionNo: number;
  pairKey: string;
  firstCriterion: { code: string; name: string };
  secondCriterion: { code: string; name: string };
  currentValue: number;
  currentLabel: string;
  currentSaaty: string;
  suggestedValue: number;
  suggestedLabel: string;
  suggestedSaaty: string;
  projectedCr: number;
  crReduction: number;
  reason: string;
}
```

#### a. Cek Konsistensi (`POST /api/public/ahp/check`)
```ts
const checkRes = await fetch("/api/public/ahp/check", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ upperPairs }), // harus berisi seluruh 15 key pertanyaan
});

const checkData = (await checkRes.json()) as {
  isConsistent?: boolean;
  cr?: number;
  diagnosis?: DiagnosisItem[];
  error?: string;
};

if (!checkRes.ok) {
  // Status 400: tampilkan checkData.error
} else if (!checkData.isConsistent) {
  // Arahkan ke step Rollback menggunakan checkData.diagnosis
}
```

#### b. Simpan Jawaban & Ambil Ranking (`POST /api/public/responses`)
```ts
const submitRes = await fetch("/api/public/responses", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: userName.trim(),
    role: userRole.trim() || undefined,
    upperPairs,
  }),
});

const submitData = await submitRes.json();

if (submitRes.status === 201) {
  // Berhasil:
  // - submitData.respondent (id, code, name, source: "public")
  // - submitData.ahp.criteriaWeights (bobot per kriteria C1..C6)
  // - submitData.saw.rankings (daftar smartphone terurut rank 1..N beserta skor `vi`)
} else if (submitRes.status === 422) {
  // Belum konsisten: masuk ke layar rollback memakai `submitData.diagnosis`
} else if (submitRes.status === 409) {
  // Nama responden sudah terdaftar di DB, minta user memakai nama/inisial lain
} else if (submitRes.status === 429) {
  // Rate limit: maksimal 15 kali submit per menit per IP
} else {
  // Error validasi lain (400) -> tampilkan `submitData.error`
}
```

> **Tip Spesifikasi Smartphone:** `submitData.saw.rankings` berisi `alternativeId`, `code`, `name`, `rawValues`, `normalizedValues`, `weightedValues`, `vi`, dan `rank`. Jika ingin menampilkan detail kamera (`camMainMp`, `camLens`, `camOis`, `camVideo`), harga dalam format Rupiah, RAM, baterai, dan chipset di kartu rekomendasi, cocokkan `alternativeId` dengan data dari `GET /api/public/alternatives`.

---

## 7. Checklist Verifikasi Sebelum Selesai

1. **Alur Konsisten:** Isi 15 pertanyaan yang konsisten → cek `/api/public/responses` mengembalikan `201 Created`, menampilkan bobot kriteria user + Top 3 & tabel ranking SAW, dan data user baru muncul di `/admin/responden` dengan label **`Publik`** (kode otomatis berurutan `R3`, `R4`, dst.).
2. **Alur *Rollback*:** Uji jawaban kontradiktif (mis. `C1:C2 = 9`, `C1:C3 = 1/9`, `C2:C3 = 9`) → pastikan muncul daftar pertanyaan penyebab dari `diagnosis[]`, tombol saran dapat diterapkan, dan setelah konsisten user bisa menyimpan hasil.
3. **Validasi Nama Duplikat:** Uji submit dengan nama yang sudah terdaftar (`Vano` atau nama yang baru dibuat) → pastikan pesan error `409` tertampil rapi tanpa menghapus jawaban yang sudah diisi user.
4. **Cek Build:** Jalankan `npx tsc --noEmit`, `npm run lint`, dan `npx next build --webpack` tanpa error.

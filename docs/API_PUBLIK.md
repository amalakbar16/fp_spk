# Dokumentasi Kontrak API Publik (Sisi User)

API publik digunakan oleh halaman user (tanpa login admin) untuk menampilkan kuesioner perbandingan berpasangan **AHP**, memeriksa konsistensi jawaban secara langsung (termasuk diagnosis *rollback* jika `CR > 0,10`), menyimpan jawaban responden yang konsisten ke database, dan menerima hasil pemeringkatan **SAW** untuk pengguna tersebut.

---

## Ringkasan Endpoint

| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/public/criteria` | Mengambil 6 definisi kriteria (`C1`–`C6`), tipe `benefit`/`cost`, satuan, & skala. |
| `GET` | `/api/public/alternatives` | Mengambil daftar 30+ alternatif smartphone dari database. |
| `GET` | `/api/public/questions` | Mengambil urutan 15 pertanyaan perbandingan kriteria + pilihan skala Saaty. |
| `POST` | `/api/public/ahp/check` | Menguji bobot AHP & `CR` **tanpa menyimpan**. Jika `CR > 0,10`, mengembalikan daftar pertanyaan penyebab untuk fitur *rollback*. |
| `POST` | `/api/public/responses` | Menyimpan responden baru (`source = "public"`) dan mengembalikan bobot AHP + ranking SAW lengkap **jika dan hanya jika `CR <= 0,10`**. |

---

## 1. `GET /api/public/criteria`

**Response `200 OK`:**
```json
{
  "criteria": [
    {
      "id": 1,
      "code": "C1",
      "name": "Harga",
      "attributeType": "cost",
      "unit": "Rp",
      "scaleDescription": "Harga beli smartphone dalam Rupiah (semakin rendah semakin baik / cost)."
    }
  ]
}
```

---

## 2. `GET /api/public/alternatives`

**Response `200 OK`:**
```json
{
  "count": 30,
  "alternatives": [
    {
      "id": 120022,
      "code": "A22",
      "name": "Poco F7",
      "price": 6299000,
      "processorScore": 2081,
      "ramGb": 12,
      "storageGb": 512,
      "batteryMah": 6500,
      "cameraScore": 75,
      "camMainMp": 50,
      "camUwMp": 8,
      "camTeleMp": 0,
      "camFrontMp": 20,
      "camLens": "Utama+UW",
      "camOis": "Utama",
      "camVideo": "4K 60 fps"
    }
  ]
}
```

---

## 3. `GET /api/public/questions`

Mengembalikan 15 pertanyaan berpasangan (`C1:C2` sampai `C5:C6`) beserta 9 pilihan skala ganjil Saaty (`9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9`).

**Response `200 OK`:**
```json
{
  "totalQuestions": 15,
  "questions": [
    {
      "no": 1,
      "key": "C1:C2",
      "firstCriterion": { "code": "C1", "name": "Harga", "unit": "Rp" },
      "secondCriterion": { "code": "C2", "name": "Prosesor", "unit": "Poin (rb)" },
      "prompt": "Antara Harga (C1) dan Prosesor (C2), mana yang lebih Anda prioritaskan?"
    }
  ],
  "scaleOptions": [
    {
      "value": 9,
      "saatyLabel": "9",
      "label": "9 - Mutlak lebih penting",
      "questionnaireLabel": "Kriteria Pertama (Skala 9)"
    }
  ]
}
```

> **Catatan nilai:**
> - Nilai `> 1` (contoh `3`, `5`, `7`, `9`) berarti `firstCriterion` lebih penting daripada `secondCriterion`.
> - Nilai `1` berarti kedua kriteria sama penting.
> - Nilai `< 1` (contoh `0.3333333333333333` atau `1/3`) berarti `secondCriterion` lebih penting daripada `firstCriterion`.

---

## 4. `POST /api/public/ahp/check`

Menghitung bobot AHP dan `CR` tanpa menulis ke database. Berguna untuk pengecekan sebelum langkah final atau langkah *rollback*.

**Request Body:**
```json
{
  "upperPairs": {
    "C1:C2": 0.3333333333333333,
    "C1:C3": 0.3333333333333333,
    "C1:C4": 0.3333333333333333,
    "C1:C5": 3,
    "C1:C6": 0.14285714285714285,
    "C2:C3": 3,
    "C2:C4": 1,
    "C2:C5": 3,
    "C2:C6": 0.2,
    "C3:C4": 0.2,
    "C3:C5": 5,
    "C3:C6": 0.3333333333333333,
    "C4:C5": 5,
    "C4:C6": 0.3333333333333333,
    "C5:C6": 0.14285714285714285
  }
}
```

**Response `200 OK` (Jika Konsisten):**
```json
{
  "isConsistent": true,
  "cr": 0.09955437756651846,
  "ci": 0.12344742818248289,
  "lambdaMax": 6.617237140912414,
  "ri": 1.24,
  "weights": [0.062578, 0.154963, 0.115436, 0.205772, 0.036629, 0.424622],
  "criteriaWeights": [
    { "code": "C1", "name": "Harga", "attributeType": "cost", "weight": 0.062578 }
  ],
  "diagnosis": []
}
```

**Response `200 OK` (Jika Tidak Konsisten):**
`isConsistent` bernilai `false`, dan array `diagnosis` terisi maksimal 5 pertanyaan yang paling memengaruhi ketidakkonsistenan, terurut dari penurunan CR terbesar:
```json
{
  "isConsistent": false,
  "cr": 0.3214,
  "diagnosis": [
    {
      "questionNo": 1,
      "pairKey": "C1:C2",
      "firstCriterion": { "code": "C1", "name": "Harga" },
      "secondCriterion": { "code": "C2", "name": "Prosesor" },
      "currentValue": 0.14285714285714285,
      "currentLabel": "Kriteria Kedua (Skala 7)",
      "currentSaaty": "1/7",
      "suggestedValue": 0.3333333333333333,
      "suggestedLabel": "Kriteria Kedua (Skala 3)",
      "suggestedSaaty": "1/3",
      "projectedCr": 0.1842,
      "crReduction": 0.1372,
      "deviationScore": 1.48,
      "reason": "Pertanyaan #1 (Harga vs Prosesor): ..."
    }
  ]
}
```

---

## 5. `POST /api/public/responses`

Memvalidasi input, memeriksa konsistensi, menyimpan responden (`source = "public"`) jika `CR <= 0,10`, lalu mengembalikan bobot AHP dan ranking SAW untuk responden tersebut.

**Request Body:**
```json
{
  "name": "Budi Mahasiswa",
  "role": "Mahasiswa Informatika",
  "upperPairs": {
    "C1:C2": 0.3333333333333333,
    "...": "..."
  }
}
```
> Field `role` bersifat opsional (default `"Mahasiswa Aktif"`). Field `name` wajib diisi (2–100 karakter) dan unik; bila nama sudah terdaftar akan mengembalikan `409 Conflict`.

**Response `201 Created` (Konsisten):**
```json
{
  "respondent": {
    "id": 15,
    "code": "R8",
    "name": "Budi Mahasiswa",
    "role": "Mahasiswa Informatika",
    "source": "public",
    "submittedAt": "2026-12-09 18:00:00"
  },
  "ahp": {
    "isConsistent": true,
    "cr": 0.09955,
    "ci": 0.12345,
    "lambdaMax": 6.61724,
    "ri": 1.24,
    "weights": [0.062578, 0.154963, 0.115436, 0.205772, 0.036629, 0.424622],
    "criteriaWeights": [ ... ]
  },
  "saw": {
    "criteriaStats": [ ... ],
    "rows": [ ... ],
    "rankings": [
      {
        "alternativeId": 120022,
        "code": "A22",
        "name": "Poco F7",
        "rawValues": [6299000, 2081, 12, 512, 6500, 75],
        "normalizedValues": [0.761867, 0.904389, 1, 1, 0.928571, 0.892857],
        "weightedValues": [0.047676, 0.140147, 0.115436, 0.205772, 0.034013, 0.379127],
        "vi": 0.922171,
        "rank": 1
      }
    ]
  }
}
```

---

## Kode Status Error Umum

| Status | Arti | Contoh Kondisi |
| :--- | :--- | :--- |
| `400` | Validasi input gagal | Nama kosong, jumlah pasangan `< 15`, atau angka bukan skala ganjil Saaty (`9, 7, 5, 3, 1, 1/3, 1/5, 1/7, 1/9`). |
| `409` | Konflik data duplikat | `name` responden sudah pernah digunakan di database. |
| `422` | Penilaian tidak konsisten | `CR > 0,10`. Response menyertakan `diagnosis[]` (pertanyaan, `reason`, `suggestedValue`) untuk layar *rollback*. Data **tidak** disimpan ke database. |
| `429` | Rate limit terlampaui | Lebih dari 15 kali submit dari IP yang sama dalam 1 menit (`Retry-After` header dikirim). |

---

## Alur Frontend User yang Disarankan (*Rollback Flow*)

1. Saat halaman dibuka, panggil `GET /api/public/questions` untuk merender 15 pertanyaan berpasangan secara berurutan (step-by-step atau per bagian) menggunakan `scaleOptions`.
2. Setelah ke-15 jawaban terisi (dan user mengisi nama), panggil `POST /api/public/ahp/check` (atau langsung `POST /api/public/responses`).
3. Jika response menunjukkan `isConsistent: false` (HTTP `422` pada `/responses`):
   - Tampilkan layar *rollback* hanya untuk pertanyaan yang tercantum di `diagnosis[]` (mis. pertanyaan #`questionNo`).
   - Tampilkan teks `reason`, jawaban user saat ini (`currentLabel`), dan tombol saran (`suggestedLabel` -> set `upperPairs[pairKey] = suggestedValue`).
   - Setelah user memperbaiki jawaban, kirim ulang ke `/api/public/ahp/check` hingga `isConsistent === true`, lalu submit ke `POST /api/public/responses`.
4. Ketika mendapat HTTP `201 Created`, tampilkan bobot prioritas kriteria (`ahp.criteriaWeights`) dan daftar peringkat rekomendasi (`saw.rankings`), serta gabungkan spesifikasi detailnya dari `GET /api/public/alternatives` bila diperlukan.

# PEMBARUAN WEBSITE P2M POLIBATAM — LARAVEL + NEXT.JS

Website **Pusat Penelitian dan Pengabdian kepada Masyarakat (P2M / P3M) Politeknik Negeri Batam**, dibangun ulang menjadi dua aplikasi terpisah: backend Laravel (API JSON + MySQL) dan frontend Next.js (App Router + Tailwind CSS).

| | |
|---|---|
| **Mahasiswa** | Farhan Mansyuri |
| **NIM** | 3312511141 |
| **Jurusan / Prodi** | Teknik Informatika |
| **Backend** | Laravel 12 · PHP 8.2 · MySQL 8 · `backend/` |
| **Frontend** | Next.js 16 App Router · React 19 · Tailwind CSS 4 · `frontend/` |
| **Database** | MySQL — `p2m_polibatam` (`utf8mb4_unicode_ci`) |
| **Website referensi** | https://p2m.polibatam.ac.id/ |
| **Repository** | https://github.com/deoduscha-tech/PEMBARUAN_WEBSITE-POLIBATAM_AC_ID |

---

## Fitur

### Halaman publik
- **Beranda** — ticker berita berjalan, slider berita unggulan (+ swipe di ponsel), tab sidebar (Latest / Popular / Trending), daftar berita, kartu "You missed".
- **Berita** — daftar dengan pencarian, saring kategori, paginasi; halaman detail dengan berita terkait.
- **Profil, Penelitian, Pengabdian, Publikasi (per tahun), HKI (per tahun), Statistik (grafik Datawrapper), Polibatam University Berdampak, Tupoksi, Kontak, Laporan Tahunan**.
- **Dua bahasa** — tombol bendera Indonesia / Inggris di header; mengganti seluruh UI, tanggal, judul, ringkasan, dan isi berita/halaman. Pilihan disimpan di cookie `p2m_bahasa` + localStorage.
- **Statistik** — 11 grafik Datawrapper yang bisa diatur/diurutkan/disembunyikan dari panel admin.
- **Responsif** — hape (390px), tablet (768px), laptop (1280px+); menu hamburger di bawah 1024px.

### Panel admin (`/admin`)
- **Dashboard** — angka ringkas (total berita, terbit, draf, unggulan, total dibaca), donut per kategori, berita terpopuler, aksi cepat.
- **Berita** — CRUD penuh, unggah gambar (seret-lepas / pilih berkas), editor blok isi (paragraf, sub judul, daftar, tautan, tabel, gambar) tanpa menulis HTML, status terbit/draf, unggulan, slider, kartu beranda, urutan, hapus cepat.
- **HKI** — data per tahun: judul, jenis, pencipta, nomor permohonan; tambah tahun baru; hapus tahun.
- **Publikasi** — luaran per tahun dengan editor blok + pratinjau; ringkasan butir.
- **Statistik** — kelola grafik Datawrapper (tempel tautan embed, ID & versi terisi otomatis), ukuran, urutan.
- **Profil & Halaman** — sunting judul, pengunjung, paragraf pengantar, serta isian khusus kontak (nama, jabatan, email, alamat, peta) dan tupoksi (tugas, kewenangan).
- **Tampilan Beranda** — 12 pengaturan label & jumlah berita beranda dengan pratinjau.
- **Laporan** — unduh **Excel (.xlsx)** dan **PDF** untuk Statistik, Berita, HKI, Publikasi (bisa difilter per tahun).
- **Profil Admin** — ubah nama tampilan, ganti kata sandi (tersimpan sebagai hash), peringatan bila masih memakai sandi bawaan.
- **Notifikasi** & **pencarian menu (Ctrl+K)**.
- Semua form punya label, petunjuk, dan pesan galat per-isian; simpan menempel di bawah; ada dialog konfirmasi hapus dan notifikasi Toast.

---

## Arsitektur

```
┌────────────────────────────┐          ┌────────────────────────────┐
│  FRONTEND (Next.js 16)     │  HTTP    │  BACKEND (Laravel 12)      │
│  frontend/   :3000         │ ───────► │  backend/    :8000         │
│                            │  /api/*  │                            │
│  • Server Component        │  JSON    │  • API JSON (42 route)     │
│  • Proxy /api → Laravel    │          │  • Validasi & auth token   │
│  • Panel admin /admin      │          │  • Repository + MySQL      │
│  • Switcher bahasa (ID/EN) │          │  • Laporan Excel/PDF       │
└────────────────────────────┘          └────────────────────────────┘
        yang dilihat user                        pemilik data
```

- **Next.js tidak mengakses database** — semua data lewat API Laravel. Browser memanggil `/api/...` ke Next.js lalu diteruskan `rewrites` ke Laravel (tanpa CORS).
- **Bahasa** — tombol bendera menulis cookie `p2m_bahasa`; Server Component membaca cookie lalu meminta `?lang=en` ke API. Terjemahan disimpan di kolom JSON `translations` (tidak menimpa teks Indonesia).
- **Auth admin** — token HMAC (`payload.signature`) dikirim lewat header `Authorization: Bearer`. Semua route `/api/admin/*` menolak tanpa token (401).
- **Database** — MySQL `p2m_polibatam`; skema di `backend/database/migrations`, data awal di `backend/database/seeders`.

### Tabel utama

| Tabel | Isi |
|---|---|
| `news_posts` | 11 berita (judul, slug, kategori, isi HTML, blok isi, gambar, status, unggulan, slider, kartu beranda, terjemahan) |
| `hki_years` | arsip HKI per tahun (JSON daftar + ringkasan, views) |
| `site_contents` | konten halaman statis (`halaman:<slug>`), publikasi, statistik, kontak, tupoksi (+ terjemahan) |
| `settings` | pengaturan beranda, nama admin, hash kata sandi admin |
| `admin_logins` | riwayat masuk admin |
| `users`, `sessions`, `cache`, `jobs` | bawaan Laravel |

---

## Struktur folder

```
PEMBARUAN_WEBSITE-POLIBATAM_AC_ID/
├── backend/                          ← Laravel (API JSON + MySQL)
│   ├── app/
│   │   ├── Http/Controllers/Api/     ← 15 controller JSON
│   │   │   ├── AuthApiController.php        ← login / token
│   │   │   ├── NewsApiController.php        ← berita, beranda, laporan tahunan
│   │   │   ├── NewsAdminApiController.php   ← CRUD berita
│   │   │   ├── HalamanApiController.php     ← halaman statis
│   │   │   ├── HkiApiController.php         ← arsip HKI
│   │   │   ├── PublikasiApiController.php   ← publikasi per tahun
│   │   │   ├── StatistikApiController.php   ← grafik statistik
│   │   │   ├── TupoksiApiController.php
│   │   │   ├── KontakApiController.php
│   │   │   ├── AdminWorkspaceApiController.php  ← ringkasan, berita admin, pengaturan
│   │   │   ├── AdminContentApiController.php    ← HKI, publikasi, halaman
│   │   │   ├── AdminProfileApiController.php    ← profil admin, ganti sandi, notifikasi
│   │   │   ├── AdminStatistikApiController.php  ← kelola grafik
│   │   │   ├── LaporanApiController.php         ← Excel & PDF
│   │   │   └── UploadApiController.php          ← unggah gambar
│   │   ├── Support/
│   │   │   ├── NewsRepository.php      ← baca/tulis berita
│   │   │   ├── HkiRepository.php
│   │   │   ├── SiteContentRepository.php
│   │   │   ├── SiteSettings.php
│   │   │   ├── AdminCredentials.php    ← hash sandi, nama, riwayat login
│   │   │   ├── HtmlToBlocks.php        ← HTML lama → blok editor
│   │   │   ├── Terjemahan.php          ← gabung data EN dengan ID
│   │   │   └── Laporan/{PdfWriter,XlsxWriter}.php ← generator tanpa dependensi
│   │   └── Models/User.php
│   ├── database/
│   │   ├── migrations/                 ← skema + kolom terjemahan
│   │   ├── seeders/                    ← DatabaseSeeder, TerjemahanSeeder
│   │   ├── setup-mysql.sql             ← membuat DB + user p2m_app
│   │   └── README.md                   ← dokumentasi skema database
│   ├── resources/
│   │   ├── routes/{api,web,console}.php
│   │   └── data/                       ← data awal (berita, hki, publikasi, halaman, ...)
│   ├── public/images/                  ← gambar berita (lokal)
│   ├── tests/Feature/                  ← 4 file test (lolos)
│   ├── config/admin.php                ← kredensial admin bawaan
│   └── .env / .env.example
│
├── frontend/                         ← Next.js 16 (App Router)
│   ├── app/
│   │   ├── layout.js, globals.css, page.jsx (beranda)
│   │   ├── berita/, profil/, penelitian/, pengabdian/, publikasi/, hki/,
│   │   │   statistik/, berdampak/, tupoksi/, kontak/, laporan-tahunan/, informasi/
│   │   └── admin/                      ← login, dashboard, berita, hki, publikasi,
│   │                                       statistik, profil, beranda, laporan, profil-admin
│   ├── components/                     ← SiteHeader, MainNav, LanguageToggle, FeaturedSlider,
│   │                                       SidebarTabs, EditorialPage, RisetPage, AdminShell, AdminUI, ...
│   ├── lib/
│   │   ├── api.js                      ← fetch ke API Laravel
│   │   ├── bahasa.jsx                  ← context bahasa ID/EN + kamus label
│   │   ├── bahasa-server.js            ← baca cookie di Server Component
│   │   ├── label-bahasa.js             ← label UI untuk Server Component
│   │   └── adminSession.js             ← token admin di localStorage
│   ├── public/images/                  ← gambar (dilayani frontend)
│   ├── next.config.mjs                 ← rewrites /api, /storage, /images → Laravel
│   └── .env.local / .env.local.example
│
├── .tools/                           ← skrip bantu (jalankan backend/frontend/tunnel)
├── CHANGELOG.md
├── LICENSE
├── THIRD-PARTY-NOTICES.md       ← atribusi lisensi pustaka pihak ketiga
└── README.md
```

---

## Menjalankan (lokal)

### Prasyarat
- PHP 8.2+ dengan ekstensi `pdo_mysql`, `zip`, `gd`
- Composer, Node.js 18+ (dianjurkan 20+)
- MySQL 8 (atau MariaDB) — Laragon / XAMPP / Docker

### 1. Siapkan database (sekali saja)

```bash
cd backend
mysql -u root -p < database/setup-mysql.sql
```

Salin `.env.example` → `.env` lalu pastikan:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=p2m_polibatam
DB_USERNAME=p2m_app
DB_PASSWORD=P2M_polibatam_2026
```

Lalu:

```bash
composer install
php artisan key:generate
php artisan migrate --seed
php artisan db:seed --class=TerjemahanSeeder   # terjemahan Inggris
php artisan storage:link
```

### 2. Backend Laravel

```bash
cd backend
php artisan serve
# → http://127.0.0.1:8000
```

### 3. Frontend Next.js

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

Buka **http://localhost:3000**. Laravel berjalan di belakang sebagai penyedia data.

> Mode produksi: `npm run build` lalu `npm start`.

### Akun admin bawaan

```
username: admin
password: admin123
```

Login di **http://localhost:3000/admin/login**. Segera ganti kata sandi lewat **Admin → Profil Admin → Ganti Kata Sandi** (tersimpan sebagai hash di database, bukan di `.env`).

---

## API Laravel

Semua endpoint mengembalikan JSON. Tambahkan `?lang=en` untuk versi bahasa Inggris; default Indonesia.

### Publik

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/beranda` | Data beranda: slider, ticker, tab sidebar, settings |
| GET | `/api/berita` | Daftar berita (`?limit=`, `?page=`, `?per_page=`, `?category=`, `?q=`, `?featured=`) |
| GET | `/api/berita/{slug}` | Detail berita + berita terkait |
| GET | `/api/halaman` · `/api/halaman/{slug}` | Halaman statis (profil, penelitian, pengabdian, kontak, tupoksi, ...) |
| GET | `/api/publikasi` · `/api/publikasi/{tahun}` | Arsip publikasi per tahun |
| GET | `/api/hki` · `/api/hki/{tahun}` | Arsip HKI per tahun |
| GET | `/api/statistik` | Judul + daftar grafik Datawrapper |
| GET | `/api/kontak` · `/api/tupoksi` | Kontak & tupoksi |
| GET | `/api/laporan-tahunan` | Laporan Tahunan P3M 2025 |

### Autentikasi

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/login` | Login admin → `{ token, name, username }` (rate limit 5/menit) |
| GET | `/api/auth/me` | Data admin aktif |
| DELETE | `/api/auth/login` | Logout (token stateless) |

### Admin (butuh header `Authorization: Bearer <token>`)

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/admin/ringkasan` | Angka ringkas dashboard |
| GET | `/api/admin/berita` | Semua berita termasuk draf |
| POST/PUT/DELETE | `/api/berita` · `/api/berita/{id}` | CRUD berita (mendukung unggah `image`) |
| GET/POST | `/api/admin/pengaturan` | Pengaturan beranda + label terjemahan |
| GET | `/api/admin/hki` · `/api/admin/hki/{year}` | Daftar / detail HKI |
| POST/DELETE | `/api/admin/hki/{year}` | Simpan / hapus HKI tahun |
| GET/POST | `/api/admin/publikasi` · `/api/admin/publikasi/{year}` | Arsip publikasi |
| GET/POST | `/api/admin/profil` · `/api/admin/profil/{slug}` | Halaman statis (kontak, tupoksi, profil, ...) |
| GET/POST | `/api/admin/statistik` | Kelola grafik Datawrapper |
| GET | `/api/admin/laporan` · `/api/admin/laporan/{jenis}?format=xlsx\|pdf&tahun=YYYY` | Unduh laporan Excel/PDF |
| GET/PUT | `/api/admin/profil-admin` | Profil admin (nama tampilan) |
| POST | `/api/admin/ganti-sandi` | Ganti kata sandi |
| GET | `/api/admin/notifikasi` | Pemberitahuan panel |
| POST | `/api/admin/upload` | Unggah gambar (JPG/PNG/WEBP/GIF, maks 5 MB) |

Contoh:

```bash
curl http://127.0.0.1:8000/api/berita

TOKEN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' | jq -r .token)

curl -H "Authorization: Bearer $TOKEN" http://127.0.0.1:8000/api/admin/ringkasan
```

---

## Halaman

### Publik

| Halaman | URL |
|---|---|
| Beranda | `/` |
| Informasi | `/informasi` |
| Berita | `/berita` · `/berita/[slug]` |
| Profil | `/profil` · `/profil/renstra-penelitian` · `/profil/rip-pengabdian` |
| Penelitian · Pengabdian | `/penelitian` · `/pengabdian` |
| Publikasi | `/publikasi` · `/tahun-2024` … |
| HKI | `/hki` · `/hki/tahun-2024` … · `/hki/pendaftaran` |
| Statistik | `/statistik` |
| Polibatam University Berdampak | `/berdampak` |
| Tupoksi · Kontak | `/tupoksi` · `/kontak` |
| Laporan Tahunan | `/laporan-tahunan` |

### Admin

| Halaman | URL |
|---|---|
| Login | `/admin/login` |
| Dashboard | `/admin` |
| Berita | `/admin/berita` |
| HKI | `/admin/hki` |
| Publikasi | `/admin/publikasi` |
| Statistik | `/admin/statistik` |
| Profil & Halaman | `/admin/profil` |
| Tampilan Beranda | `/admin/beranda` |
| Laporan & Unduhan | `/admin/laporan` |
| Profil Admin | `/admin/profil-admin` |

### Tautan eksternal

| Menu | Tujuan |
|---|---|
| SINTA | https://sinta.kemdiktisaintek.go.id/affiliations/profile/564 |
| Jurnal | https://jurnal.polibatam.ac.id/ |
| Direktori Center of Excellence (COE) | https://psteam.polibatam.ac.id/coe |

---

## Pengujian

```bash
cd backend
php artisan test
```

Test memakai SQLite in-memory ( konfigurasi di `backend/phpunit.xml` ), jadi tidak mengusik database MySQL.

---

## Deploy

Panduan langkah-demi-langkah ada di [DEPLOY.md](DEPLOY.md) (Vercel + Render + TiDB gratis) — lihat juga file `vercel.json` dan `render.yaml`.

### Opsi A — gratis (frontend Vercel + backend Render + database TiDB/Aiven)

1. **Database** — buat MySQL gratis (TiDB Serverless / Aiven / Railway), salin `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`.
2. **Backend** — buat Web Service di Render dari repo ini dengan root `backend/`:
   - Build: `composer install --no-dev && php artisan migrate --force`
   - Start: `php artisan serve --host=0.0.0.0 --port=$PORT`
   - Environment: semua `DB_*`, `APP_KEY`, `APP_URL` (URL Render), `ADMIN_USERNAME`, `ADMIN_PASSWORD`
3. **Frontend** — impor repo di Vercel dengan root `frontend/`, isi:
   - `API_URL` = `https://<nama-backend>.onrender.com/api`
   - `NEXT_PUBLIC_API_URL` = `/api`

> Catatan gratis: backend tidur setelah idle ~15 menit (muat pertama lambat), dan file upload hilang tiap redeploy — untuk produksi jangka panjang pakai Opsi B.

### Opsi B — VPS gratis (Oracle Cloud Always Free)

Jalankan nginx + PHP-FPM + MySQL + Next.js (`npm run build && npm start`) di satu mesin, dengan `php artisan storage:link` agar unggahan awet. Pasang SSL (Let's Encrypt).

---

## Warna (Identitas Polibatam)

| Peran | Hex |
|---|---|
| Primary | `#1e6fd9` |
| Primary dark | `#0e5ebf` |
| Navy (gelap) | `#0a1428` |
| Gold (aksen) | `#f0c869` |
| Surface | `#efefef` |
| Text | `#1f2937` |
| Muted | `#6b7787` |

---

## Lisensi

[MIT](LICENSE) © 2026 Farhan Mansyuri — Pusat Penelitian dan Pengabdian kepada Masyarakat (P2M), Politeknik Negeri Batam.

### Atribusi pihak ketiga

Proyek ini memakai pustaka pihak ketiga yang masing-masing memiliki lisensi sendiri (Laravel, Symfony, Next.js, React, Tailwind CSS, dan lainnya). Rincian daftar paket, versi, penulis, dan lisensinya ada di [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Ringkasan:
- **Backend**: 111 paket Composer — mayoritas MIT (77), sisanya BSD-3-Clause (33), Apache-2.0 (1).
- **Frontend**: 41 paket npm — mayoritas MIT (27), sisanya Apache-2.0, ISC, MPL-2.0, BSD, 0BSD, CC-BY-4.0.
- **Aset konten**: grafik Datawrapper, gambar & data dari situs resmi Pusat P2M Polibatam (hak cipta Polibatam).

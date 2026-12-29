# Panduan Deploy Gratis

Proyek ini terdiri dari **3 komponen**. Rencana gratis yang paling praktis:

| Komponen | Layanan | Paket | URL contoh |
|---|---|---|---|
| Frontend Next.js | **Vercel** | Hobby (gratis) | `https://p2m-polibatam.vercel.app` |
| Backend Laravel | **Render** | Web Service Free | `https://p2m-backend.onrender.com` |
| Database MySQL | **TiDB Serverless** | Free (5 GB) | `gateway01.ap-southeast-1.prod.aws.tidbcloud.com` |

Semua terhubung ke GitHub → setiap `git push` otomatis deploy ulang.

> **Batasan gratis yang harus Anda tahu**
> - Render free **tidur setelah ~15 menit idle** → permintaan pertama setelah itu bisa 30–60 detik.
> - Storage Render **tidak permanen**: gambar yang diunggah lewat panel admin hilang saat redeploy. Untuk produksi jangka panjang pakai Oracle Cloud / VPS (lihat bagian akhir) atau simpan gambar di object storage.
> - TiDB free: 5 GB, cukup untuk data situs ini.

---

## Urutan deploy (penting: mulai dari database)

### 1. Database — TiDB Serverless

1. Buka https://tidbcloud.com → **Create Cluster** → pilih **Serverless** → region **Singapore** → nama cluster `p2m-polibatam`.
2. Tunggu cluster aktif (~1 menit), klik **Connect**.
3. Pilih **Connect with a connection string** → pilih **Laravel / PHP**.
4. Catat 4 hal yang ditampilkan:
   - **Host** (mis. `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`)
   - **Port** (`4000`)
   - **User** (mis. `2ABCxxxx.root`)
   - **Password** (baru dibuat — simpan!)
   - **Database** — buat database baru lewat menu **SQL Explorer**:
     ```sql
     CREATE DATABASE p2m_polibatam CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
     ```
5. Susun `DB_URL` yang akan dipakai backend:
   ```
   mysql://USER:PASSWORD@HOST:4000/p2m_polibatam?sslaccept=strict
   ```
   > Kalau password mengandung karakter `@`, `:` atau `/`, ganti dulu dengan yang tidak mengandung karakter itu, atau URL-encode.

### 2. Backend — Render

1. Buka https://render.com → **Sign Up with GitHub** (akun gratis, tanpa kartu kredit).
2. **New +** → **Blueprint** → pilih repo `deoduscha-tech/PEMBARUAN_WEBSITE-POLIBATAM_AC_ID` → **Connect**.
3. Render otomatis membaca `render.yaml` (file di root repo). Klik **Apply**.
4. Isi variabel yang bertanda **sync: false** di tab **Environment**:
   - `APP_KEY` — buat dengan perintah berikut di terminal lokal Anda, lalu tempel hasilnya:
     ```bash
     php -r "echo 'base64:'.base64_encode(random_bytes(32)), PHP_EOL;"
     ```
   - `DB_URL` — tempel koneksi dari langkah 1
   - `ADMIN_PASSWORD` — kata sandi admin yang ingin dipakai (JANGAN `admin123`!)
5. Klik **Manual Deploy → Clear build cache & Deploy**.
6. Tunggu sampai status **Live** (log build harus menampilkan `migrate` dan `seed` sukses).
7. Cek backend hidup:
   - Buka `https://p2m-backend.onrender.com/api/berita` → harus mengembalikan JSON `{"data":[…]}`.
   - Buka `https://p2m-backend.onrender.com/up` → harus balas `OK` (health check).

> Jika nama layanan Anda tidak `p2m-backend`, ganti `APP_URL` di Render Environment dengan URL aslinya: `https://<nama-layanan>.onrender.com`.

### 3. Frontend — Vercel

1. Buka https://vercel.com → **Sign Up with GitHub**.
2. **Add New → Project** → **Import Git Repository** → pilih `deoduscha-tech/PEMBARUAN_WEBSITE-POLIBATAM_AC_ID`.
3. Di bagian **Configure Project**:
   - **Root Directory**: `frontend` (klik *Edit* → pilih folder `frontend`)
   - **Framework Preset**: `Next.js`
   - **Build Command**: biarkan default (`next build`)
   - **Output Directory**: `.next` (default)
4. **Environment Variables** → tambahkan:
   | Name | Value |
   |---|---|
   | `API_URL` | `https://p2m-backend.onrender.com/api` |
   | `NEXT_PUBLIC_API_URL` | `/api` |
5. Klik **Deploy**.
6. Tunggu ~2 menit → selesai. URL jadi: `https://p2m-polibatam.vercel.app`.

> `vercel.json` di root repo sudah berisi konfigurasi untuk deployment dari root (bila Anda memilih Root Directory = root repo). Jika Anda memilih Root Directory = `frontend`, Vercel memakai `frontend/package.json` dan `next.config.mjs` — dua-duanya sudah siap.

### 4. Cek akhir

1. Buka URL Vercel → beranda harus tampil (bukan error).
2. Buka `https://p2m-polibatam.vercel.app/api/berita` → harus mengembalikan JSON (tanda proxy Next.js → Laravel berjalan).
3. Login admin: `https://p2m-polibatam.vercel.app/admin/login`
   - username: `admin`
   - password: yang Anda isi di `ADMIN_PASSWORD` langkah 2
4. Coba ubah satu berita → Simpan → lihat di halaman publik.
5. Klik tombol bendera **EN** → pastikan halaman berbahasa Inggris.

---

## Troubleshooting

| Gejala | Penyebab umum | Solusi |
|---|---|---|
| Beranda: "Tidak dapat memuat data dari API Laravel" | `API_URL` di Vercel salah, atau backend belum live | Cek `https://<backend>.onrender.com/api/berita` langsung di browser. Perbaiki `API_URL` di Vercel → **Redeploy** |
| Admin: "Tidak memiliki akses" saat login | `ADMIN_PASSWORD` berbeda dengan yang Anda ketik | Cek Environment di Render, samakan |
| Login berhasil tapi halaman admin kosong | Backend tidur (cold start) | Tunggu 30–60 detik lalu refresh |
| Gambar hilang setelah deploy ulang | Storage Render tidak permanen | Untuk produksi, pindah ke VPS (lihat di bawah) atau object storage |
| Build Render gagal di langkah `migrate` | `DB_URL` salah / belum buat database | Cek koneksi TiDB; pastikan database `p2m_polibatam` sudah dibuat |
| Halaman publik menampilkan bahasa Inggris terus | Cookie `p2m_bahasa=en` tersimpan | Klik bendera **ID** di header |

---

## Panduan keamanan setelah live

- Segera login ke **Admin → Profil Admin → Ganti Kata Sandi** (sandi disimpan sebagai hash di database).
- Jangan pakai `ADMIN_PASSWORD=admin123` di produksi.
- Perbarui `THIRD-PARTY-NOTICES.md` bila menambah pustaka baru.

---

## Alternatif: Oracle Cloud Always Free (VPS)

Jika ingin hosting **gratis selamanya** dengan data awet (gambar tidak hilang), satu mesin VPS sudah cukup: MySQL + PHP-FPM + nginx + Node (`npm run build && npm start`), dengan `php artisan storage:link`. Butuh kartu kredit untuk verifikasi akun.

Langkah ringkas:
1. Buat akun https://oracle.com/cloud/free/ → buat instance **VM.Standard.A1.Flex** (ARM, 2 CPU / 1 GB RAM) dengan Ubuntu 22.04.
2. Buka port 80 & 443 di Security List.
3. Install: `nginx`, `php8.2-fpm php8.2-mysql php8.2-xml php8.2-zip php8.2-mbstring`, `composer`, `mysql-server`, `nodejs` 20, `git`.
4. Clone repo → `backend`: `composer install`, isi `.env`, `php artisan migrate --seed`, `php artisan storage:link`, `php artisan serve --host=0.0.0.0 --port=8000` (via systemd).
5. `frontend`: `npm install && npm run build && npm start` (via systemd, `API_URL=http://127.0.0.1:8000/api`).
6. Nginx reverse proxy: `/` → Next.js :3000, `/api` & `/storage` & `/images` → Laravel :8000; pasang SSL Let's Encrypt (`certbot`).
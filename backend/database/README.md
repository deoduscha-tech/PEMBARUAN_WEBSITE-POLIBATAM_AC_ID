# Struktur Database — Pusat P2M Polibatam

Database: **MySQL 8** (`utf8mb4_unicode_ci`), nama `p2m_polibatam`.
Dibuat lewat migrasi Laravel (`backend/database/migrations`), diisi lewat seeder
(`backend/database/seeders/DatabaseSeeder.php`).

---

## Skema

```
users ─┐
       │  (cadangan autentikasi Laravel; panel admin memakai kredensial di
       │   config + hash tersimpan di settings.admin_password_hash)
       │
news_posts ────────── 10 berita: isi, gambar, status, slider, kartu beranda
hki_years ─────────── arsip HKI per tahun (judul, jenis, pencipta, nomor)
site_contents ─────── konten halaman statis + publikasi + statistik + kontak + tupoksi
settings ──────────── pengaturan tampilan beranda & kredensial admin
admin_logins ──────── riwayat masuk admin (untuk "terakhir masuk")
sessions / jobs / cache ─ pendukung Laravel
```

### `news_posts`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT PK | |
| title | VARCHAR(255) | |
| slug | VARCHAR(255) UNIQUE | dibangkitkan otomatis dari judul, bentrok diberi akhiran |
| category | VARCHAR(60) | Informasi, Kegiatan, Prestasi, Pengumuman… |
| author | VARCHAR(80) | default `P3M` |
| published_on | DATE | tanggal tayang |
| image | VARCHAR(500) | path lokal (`/images/...`) atau `/storage/news/...` |
| excerpt | VARCHAR(600) | ringkasan; kosong = dipotong otomatis dari isi |
| featured | BOOLEAN | ditandai unggulan |
| views | BIGINT | jumlah dibaca |
| published | BOOLEAN | `0` = draf, tidak tampil di website |
| body | LONGTEXT | HTML isi berita (untuk tampilan & cadangan) |
| body_blocks | JSON NULL | isi terstruktur untuk editor blok; otomatis dikonversi dari `body` bila kosong |
| show_in_slider | BOOLEAN | tampil di slider beranda |
| show_in_missed | BOOLEAN | tampil di kartu bawah beranda |
| sort_order | INT | urutan tampil |
| created_at / updated_at | TIMESTAMP | |

### `hki_years`
| Kolom | Tipe | Keterangan |
|---|---|---|
| year | SMALLINT PK | tahun arsip (2016–2026) |
| views | BIGINT | jumlah pengunjung |
| records | JSON | `daftar[]` karya + `ringkasan` per jenis |
| timestamps | | |

### `site_contents`
Satu baris per kunci konten — sengaja fleksibel karena tiap halaman punya
bentuk berbeda.

| key | Isi |
|---|---|
| `halaman:profil`, `halaman:informasi`, … | judul, pengunjung, paragraf pengantar, bagian berjudul (11 varian) |
| `halaman:kontak` / `kontak` | kontak person, email, alamat, peta |
| `halaman:tupoksi` / `tupoksi` | tugas & kewenangan |
| `publikasi` | arsip per tahun: label, pengunjung, blok isi |
| `statistik` | judul, pengunjung, 11 grafik Datawrapper |

### `settings`
| key | Keterangan |
|---|---|
| `ticker_label`, `ticker_count`, `home_posts_count`, `missed_title`, `missed_count`, `slider_title`, `tab_latest`, `tab_popular`, `tab_trending`, `read_more_label`, `footer_title`, `footer_text` | tampilan beranda |
| `admin_display_name` | nama admin yang tampil di panel |
| `admin_password_hash` | hash bcrypt sandi admin hasil ganti sandi dari panel |

### `admin_logins`
`id`, `username`, `ip_address`, `created_at` (diindeks) — satu baris per login berhasil.

---

## Menyiapkan database

```bash
# 1. buat database + user (sekali saja)
cd backend
mysql -u root -p < database/setup-mysql.sql

# 2. arahkan .env
#    DB_CONNECTION=mysql
#    DB_HOST=127.0.0.1
#    DB_PORT=3306
#    DB_DATABASE=p2m_polibatam
#    DB_USERNAME=p2m_app
#    DB_PASSWORD=P2M_polibatam_2026

# 3. buat tabel & isi data awal
php artisan migrate --seed
```

Jika memakai **Laragon**, MySQL bisa dinyalakan dari menu Laragon → *Start All*.
Kredensial admin bawaan: `admin` / `admin123` — **segera ganti** lewat
*Admin → Profil Admin → Ganti Kata Sandi*.

---

## Catatan pemeliharaan

- **Jangan** `php artisan migrate:fresh` di server yang sudah berisi data — perintah itu menghapus semua tabel.
- Cadangkan rutin: `mysqldump -u p2m_app -p p2m_polibatam > backup.sql`.
- Seeder bersifat *idempoten* (`insertOrIgnore`/`updateOrCreate`), aman dijalankan ulang.
- Gambar unggahan tersimpan di `backend/storage/app/public/news` dan disajikan lewat
  `backend/public/storage` (junction/symlink). Jalankan `php artisan storage:link`
  bila folder itu hilang.

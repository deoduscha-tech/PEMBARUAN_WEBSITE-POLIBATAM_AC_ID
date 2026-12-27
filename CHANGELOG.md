zxzx# Changelog

Semua perubahan penting pada proyek **Pembaruan Website P2M Polibatam** dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan penomoran versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

---

## [3.0.0] — 2026-12-27

Rilis final.

### Ditambahkan
- Atribusi lisensi pustaka pihak ketiga: `THIRD-PARTY-NOTICES.md` — 111 paket Composer
  (MIT 77, BSD-3-Clause 33, Apache-2.0 1) + 41 paket npm (MIT 27, Apache-2.0 4, ISC 3,
  MPL-2.0 2, BSD-3-Clause 1, 0BSD 1, CC-BY-4.0 1, multi-lisensi 2), serta atribusi
  aset konten (grafik Datawrapper, gambar & data situs resmi Pusat P2M Polibatam).
- Bagian atribusi pihak ketiga di README (ringkasan + tautan ke `THIRD-PARTY-NOTICES.md`).
- `@tailwindcss/postcss` versi terbaru tercatat sebagai dependensi frontend.

### Diubah
- Tag rilis final: **v3.0** (menyusul v1.0.0).
- Branch `codex/sync-frontend-backend` sudah sepenuhnya termuat di `main` — tidak ada merge
  tambahan yang diperlukan.

---

## [1.0.0] — 2026-12-25

Rilis pertama: website publik + panel admin lengkap, responsif, dua bahasa (ID/EN), database MySQL.

### Ditambahkan

**Database & backend**
- Skrip pembuatan database MySQL (`backend/database/setup-mysql.sql`): database `p2m_polibatam` (`utf8mb4_unicode_ci`) + user `p2m_app`.
- Seeder `TerjemahanSeeder` untuk label beranda, 11 halaman statis, dan 11 berita berbahasa Inggris; kolom `translations` (JSON) di `news_posts`, `site_contents`, `settings` — teks Indonesia tidak ditimpa.
- Dukungan `?lang=en` di semua endpoint publik (berita, beranda, halaman, publikasi, kontak, tupoksi) dengan fallback ke teks Indonesia bila terjemahan kosong.
- Panel admin menyimpan terjemahan: berita (`translations`), halaman (`translations`), label beranda (`translations`).
- `AdminCredentials`: kata sandi admin tersimpan sebagai hash di `settings`, nama tampilan, riwayat login di tabel `admin_logins`.
- `UploadApiController` + `POST /api/admin/upload` (JPG/PNG/WEBP/GIF, maks 5 MB).
- `LaporanApiController` + `GET /api/admin/laporan/{jenis}?format=xlsx|pdf&tahun=` untuk Rekap Statistik, Daftar Berita, Data HKI, Data Publikasi — generator XLSX & PDF tanpa dependensi tambahan.
- `AdminStatistikApiController` untuk mengelola grafik Datawrapper (ID, versi, tinggi, lebar, urutan).
- Migrasi penyelarasan daftar berita dengan situs asli p2m.polibatam.ac.id.
- Seeder mengisi seluruh 11 halaman statis ke database.
- Dokumentasi skema database (`backend/database/README.md`).

**Halaman publik**
- Pilihan bahasa **Indonesia / Inggris** lewat tombol bendera di header; pilihan disimpan di cookie + localStorage dan dibaca Server Component.
- Menu utama: PROFIL, POLIBATAM UNIVERSITY BERDAMPAK, **Direktori Center of Excellence (COE)** (tautan ke psteam.polibatam.ac.id/coe), INFORMASI, PUBLIKASI, HKI, SINTA, JURNAL, STATISTIK.
- Navigasi responsif — menu hamburger di bawah 1024px, submenu sejajar satu baris, swipe di slider.
- Halaman baru/terlengkapi: Tupoksi, Kontak, Penelitian, Pengabdian, Publikasi per tahun, HKI per tahun, Statistik (grafik Datawrapper), Polibatam University Berdampak, Laporan Tahunan.
- Komponen `NewsImage` — lazy-load, async decode, fallback bila gambar gagal.
- Gambar berita disajikan lokal (tidak lagi ke server luar p2m.polibatam.ac.id).

**Panel admin**
- Dashboard: angka ringkas, donut per kategori, berita terpopuler, aksi cepat.
- Berita: form tulis/ubah terpisah dengan unggah gambar dan editor blok; daftar ala kartu di ponsel; ubah cepat status/unggulan/slider; dialog konfirmasi hapus.
- HKI, Publikasi (editor blok + pratinjau), Statistik, Profil & Halaman (kontak & tupoksi), Tampilan Beranda (12 pengaturan dengan pratinjau), Laporan & Unduhan, Profil Admin (nama + ganti kata sandi + peringatan sandi bawaan).
- Kit komponen bersama (`AdminUI`): Field, Input, Textarea, Select, Switch, UploadGambar, Button, Panel, StatCard, Empty, Loading, Toast, ConfirmDialog, DaftarTeks.
- Sidebar dikelompokkan (Ringkasan, Buat Konten, Kelola Halaman, Laporan, Pengaturan) + pencarian menu **Ctrl+K**.
- Notifikasi di topbar dan menu akun.

### Diperbaiki
- Halaman **Tupoksi** yang sebelumnya 500 (import `Request` hilang di `TupoksiApiController`).
- **Berita lama kehilangan isi** saat disimpan: HTML lama kini otomatis dikonversi ke `body_blocks`.
- **Kontak & Tupoksi** tidak bisa disunting — struktur `contact`/`sections` kini dibaca & ditulis dengan benar.
- **Ganti kata sandi** kini benar-benar menyimpan hash (sebelumnya hanya memverifikasi sandi lama).
- **Unggah gambar** kini bisa diakses lewat `/storage` (symlink `public/storage`).
- Tabel `admin_logins` dibuat sehingga "terakhir masuk" berfungsi.
- Jumlah butir publikasi dihitung dari isi blok (bukan `<li>` yang selalu 0).
- **Slider beranda**: slide tidak lagi melebar (534px di kontainer 366px), judul terbaca utuh, overlay gelap, tab sidebar (Latest/Popular/Trending) bisa diklik.
- Overflow horizontal di beranda (101px) dihapus; semua halaman publik & admin responsif di 390 / 768 / 1280 px.
- Font input 16px di ponsel (mencegah zoom otomatis iOS).
- `useSearchParams` dibungkus `Suspense` agar build tidak gagal.
- Tabel HKI & publikasi diberi lebar minimum + scroll horizontal di ponsel.
- Kartu "You missed" & footer tidak lagi bertumpuk/terpotong.

### Diubah
- README lengkap (arsitektur, endpoint API, cara menjalankan, deploy, struktur folder).
- Folder `.tmp/` (skrip uji & screenshot) diabaikan dari repository.
- Prefetch Next.js dimatikan untuk ticker dan menu 17 tahun publikasi (mengurangi 220 request dibatalkan per halaman).
- Halaman yang memakai cookie bahasa memakai `dynamic = 'force-dynamic'` (bukan cache statis).

### Ditambahkan (lainnya)
- `LICENSE` (MIT).
- `CHANGELOG.md` ini.
- Test fitur untuk autentikasi, berita, halaman, HKI, dan pengaturan.

---

## [0.1.0] — 2026-09-14 → 2026-11-18

Versi awal sebelum rilis 1.0.0.

### Ditambahkan
- Frontend Next.js pertama (beranda, berita, halaman statis) dan backend Laravel (API JSON).
- Panel admin dasar: berita, HKI, publikasi, profil, dashboard, login, sidebar, notifikasi.
- Editor blok konten tanpa menulis HTML.
- Kelola publikasi per kategori + butir yang bisa diklik di halaman publik.
- Profil admin & pengaturan beranda.
- Halaman Laporan Tahunan yang bisa diklik.

### Diperbaiki
- Sinkronisasi frontend–backend dan navigasi.
- Menghapus sisa menu situs lama dari hasil konversi publikasi.
- Perbaikan penyimpanan data ke skema database.

---

[1.0.0]: https://github.com/deoduscha-tech/PEMBARUAN_WEBSITE-POLIBATAM_AC_ID/releases/tag/v1.0.0
[3.0.0]: https://github.com/deoduscha-tech/PEMBARUAN_WEBSITE-POLIBATAM_AC_ID/releases/tag/v3.0

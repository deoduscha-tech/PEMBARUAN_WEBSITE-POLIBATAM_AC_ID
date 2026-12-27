# Atribusi Pihak Ketiga (Third-Party Notices)

Proyek **Pembaruan Website P2M Polibatam** memakai sejumlah perangkat lunak, pustaka, dan aset pihak ketiga. Berkas ini mencatat atribusi lisensi yang wajib/etis ditampilkan sesuai ketentuan masing-masing lisensi.

Proyek sendiri dilisensikan di bawah [MIT License](LICENSE).

---

## 1. Backend — PHP / Composer

Backend Laravel 12 memakai **111 paket** di `backend/vendor/`. Rincian per lisensi:

| Lisensi | Jumlah | Keterangan |
|---|---|---|
| MIT | 77 | paket |
| BSD-3-Clause | 31 | paket |
| BSD-3-Clause / GPL-2.0-only / GPL-3.0-only (multi) | 2 | `nette/schema`, `nette/utils` — dipilih BSD-3-Clause |
| Apache-2.0 | 1 | `phpoption/phpoption` |

### Pustaka utama

| Paket | Versi | Lisensi | Penulis / Pemilik hak cipta |
|---|---|---|---|
| `laravel/framework` | 12.69.2 | MIT | Taylor Otwell |
| `symfony/*` (console, http-foundation, http-kernel, routing, dll.) | 7.4.x | MIT | Fabien Potencier, Symfon Community, Nicolas Grekas |
| `nesbot/carbon` | 3.14.0 | MIT | Brian Nesbitt, KyleKatarn |
| `monolog/monolog` | 3.12.0 | MIT | Jordi Boggiano |
| `guzzlehttp/guzzle` | 7.15.5 | MIT | Graham Campbell, Michael Dowling, dkk. |
| `league/flysystem` | 3.36.0 | MIT | Frank de Jonge |
| `vlucas/phpdotenv` | 5.7.0 | BSD-3-Clause | Graham Campbell, Vance Lucas |
| `vlucas/phpdotenv` | 5.7.0 | BSD-3-Clause | Graham Campbell, Vance Lucas |
| `doctrine/inflector` | 2.1.0 | MIT | Guilherme Blanco, Roman Borschel, Benjamin Eberlei, Jonathan Wage, Johannes Schmitt |
| `ramsey/uuid` | 4.9.3 | MIT | Ben Ramsey |
| `tijsverkoyen/css-to-inline-styles` | 2.4.0 | BSD-3-Clause | Tijs Verkoyen |
| `symfony/polyfill-*` | 1.37–1.42 | MIT | Symfony Community |
| `psr/*` | 1.x–3.x | MIT | PHP-FIG |
| `phpunit/phpunit` dan `sebastian/*` (dev) | 11.5.56 / 7.x | BSD-3-Clause | Sebastian Bergmann |
| `mockery/mockery` (dev) | 1.6.15 | BSD-3-Clause | Pádraic Brady, Dave Marshall, Nathanael Esayeas |
| `fakerphp/faker` (dev) | 1.24.1 | MIT | François Zaninotto |
| `laravel/pint`, `laravel/pail`, `laravel/sail`, `laravel/tinker`, `nunomaduro/*` (dev) | — | MIT | Taylor Otwell, Nuno Maduro |
| `phpoption/phpoption` | 1.10.0 | Apache-2.0 | Johannes M. Schmitt, Graham Campbell |

> Daftar lengkap 111 paket beserta versi & penulis: lihat `backend/vendor/composer/installed.json` atau jalankan `composer licenses` di folder `backend/`.

### Pustaka multi-lisensi

- **`nette/schema` v1.3.6** dan **`nette/utils` v4.1.5** — dilisensikan BSD-3-Clause, GPL-2.0-only, atau GPL-3.0-only (pilihan pengguna). Proyek ini memilih **BSD-3-Clause**. © David Grudl, Nette Community.

---

## 2. Frontend — Node.js / npm

Frontend Next.js memakai **41 paket** di `frontend/node_modules/`. Rincian per lisensi:

| Lisensi | Jumlah |
|---|---|
| MIT | 27 |
| Apache-2.0 | 4 |
| ISC | 3 |
| MPL-2.0 | 2 |
| BSD-3-Clause | 1 |
| 0BSD | 1 |
| CC-BY-4.0 | 1 |
| Apache-2.0 AND LGPL-3.0-or-later (dan MIT) | 2 |

### Paket utama

| Paket | Versi | Lisensi | Penulis / Pemilik hak cipta |
|---|---|---|---|
| `next` | 16.3.6 | MIT | Vercel, Inc. |
| `react` | 19.3.0 | MIT | Meta Platforms, Inc. |
| `react-dom` | 19.3.0 | MIT | Meta Platforms, Inc. |
| `tailwindcss` | 4.3.3 | MIT | Tailwind Labs, Inc. |
| `postcss` | 8.5.28 | MIT | Andrey Sitnik |
| `@tailwindcss/postcss` | 4.3.3 | MIT | Tailwind Labs, Inc. |

> Daftar lengkap 41 paket beserta versi: lihat `frontend/node_modules/*/package.json` atau jalankan `npm ls --all` di folder `frontend/`.

Paket berlisensi non-MIT (Apache-2.0, MPL-2.0, ISC, BSD, 0BSD, CC-BY-4.0, LGPL) berasal dari dependensi transitif Next.js/SWC (mis. `@next/swc-*`, `lightningcss`, `sharp`, `caniuse-lite`). Semua dipakai sesuai ketentuan lisensinya tanpa modifikasi.

---

## 3. Aset & konten

| Aset / konten | Sumber | Keterangan |
|---|---|---|
| **Grafik statistik** | [Datawrapper](https://www.datawrapper.de/) (embedded iframe) | Data grafik milik Pusat P2M Polibatam; disematkan lewat ID embed, bukan disalin. |
| **Gambar berita** | Dokumen & foto kegiatan Pusat P2M Polibatam, diambil dari situs resmi https://p2m.polibatam.ac.id/ | Diunduh ke lokal (`frontend/public/images/`, `backend/public/images/`) untuk kecepatan muat; hak cipta milik Polibatam. |
| **Logo Polibatam** | Identitas resmi Politeknik Negeri Batam | Dipakai untuk keperluan institusi. |
| **Data konten** (berita, HKI, publikasi, profil, tupoksi, kontak) | Situs resmi Pusat P2M Polibatam | Konten institusi, direplikasi untuk pembaruan website. |
| **Tailwind CSS** | Tailwind Labs — MIT | Kelas utilitas di markup. |
| **Font** | Instrument Sans (jika dimuat) | Mengikuti lisensi masing-masing font — cek `frontend/app/layout.js`. |

---

## 4. Layanan & alat pengembangan (bukan bagian distribusi)

| Alat | Lisensi | Keterangan |
|---|---|---|
| Laragon | Gratis (freeware) | Lingkungan pengembangan PHP/MySQL lokal |
| Git | GPL-2.0 | Kontrol versi |
| MySQL 8.0 | GPL-2.0 (komunitas) | Server database |
| Cloudflared (Cloudflare Tunnel) | Apache-2.0 | Tunnel uji coba lokal |
| Playwright | Apache-2.0 | Uji otomatis tampilan (hanya QA, tidak di-commit) |

---

## 5. Cara memeriksa lisensi ulang

```bash
# Backend (PHP/Composer)
cd backend
composer licenses

# Frontend (npm)
cd frontend
npm ls --all
# atau: npx license-checker --summary
```

---

*Terakhir diperbarui: Desember 2026.*

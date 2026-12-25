<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\HkiRepository;
use App\Support\SiteContentRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Pengelolaan konten selain berita, untuk panel admin Next.js.
 *
 *   HKI        : /api/admin/hki            (daftar tahun, simpan, hapus)
 *   Publikasi  : /api/admin/publikasi      (per tahun)
 *   Profil     : /api/admin/profil         (konten halaman statis)
 *
 * Semua endpoint menuntut token login yang sah.
 */
class AdminContentApiController extends Controller
{
    public function __construct(
        protected HkiRepository $hki,
        protected SiteContentRepository $content,
    ) {}

    // ------------------------------------------------------------------
    // HKI
    // ------------------------------------------------------------------

    /** GET /api/admin/hki */
    public function hkiIndex(Request $request): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $years = $this->hki->all();
        krsort($years);

        $data = [];

        foreach ($years as $year => $group) {
            $daftar = $group['daftar'] ?? [];
            $rincian = $group['ringkasan']['rincian'] ?? [];

            $data[] = [
                'year' => (int) $year,
                'views' => (int) ($group['views'] ?? 0),
                'show_summary' => (bool) ($group['show_summary'] ?? true),
                'total' => count($daftar),
                'jenis' => array_values(array_unique(array_map(
                    fn(array $row) => (string) ($row['jenis'] ?? ''),
                    $daftar
                ))),
                'ringkasan' => $rincian,
            ];
        }

        return response()->json([
            'data' => $data,
            'meta' => ['total_tahun' => count($data)],
        ]);
    }

    /** GET /api/admin/hki/{year} -> satu tahun lengkap (untuk form ubah) */
    public function hkiShow(Request $request, int $year): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $group = $this->hki->find($year);

        if ($group === null) {
            return response()->json(['message' => 'Data HKI tahun ' . $year . ' tidak ditemukan.'], 404);
        }

        return response()->json([
            'data' => [
                'year' => $year,
                'views' => (int) ($group['views'] ?? 0),
                'show_summary' => (bool) ($group['show_summary'] ?? true),
                'daftar' => $group['daftar'] ?? [],
            ],
        ]);
    }

    /** POST /api/admin/hki/{year} -> simpan satu tahun */
    public function hkiSave(Request $request, int $year): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $payload = $request->validate([
            'views' => ['nullable', 'integer', 'min:0'],
            'show_summary' => ['nullable', 'boolean'],
            'daftar' => ['nullable', 'array'],
            'daftar.*.judul' => ['required_with:daftar', 'string', 'max:500'],
            'daftar.*.jenis' => ['nullable', 'string', 'max:150'],
            'daftar.*.pencipta' => ['nullable', 'string', 'max:300'],
            'daftar.*.nomor' => ['nullable', 'string', 'max:150'],
        ]);

        $daftar = array_values(array_map(fn(array $row) => [
            'judul' => trim((string) ($row['judul'] ?? '')),
            'jenis' => trim((string) ($row['jenis'] ?? '')),
            'pencipta' => trim((string) ($row['pencipta'] ?? '')),
            'nomor' => trim((string) ($row['nomor'] ?? '')),
        ], $payload['daftar'] ?? []));

        // Ringkasan dihitung ulang dari isi tabel supaya angka tidak pernah
        // berbeda dengan jumlah baris yang benar-benar tampil.
        $perJenis = [];

        foreach ($daftar as $row) {
            $jenis = $row['jenis'] !== '' ? $row['jenis'] : 'Hak Cipta';
            $perJenis[$jenis] = ($perJenis[$jenis] ?? 0) + 1;
        }

        $ringkasan = [];

        foreach ($perJenis as $jenis => $jumlah) {
            $ringkasan[] = ['jumlah' => $jumlah, 'jenis' => $jenis];
        }

        $this->hki->saveYear($year, [
            'views' => (int) ($payload['views'] ?? 0),
            'show_summary' => (bool) ($payload['show_summary'] ?? true),
            'kolom' => ['Judul', 'Jenis HKI', 'Nama Pencipta', 'Nomor Permohonan'],
            'ringkasan' => ['total' => count($daftar), 'rincian' => $ringkasan],
            'daftar' => $daftar,
        ]);

        return response()->json([
            'message' => 'Data HKI tahun ' . $year . ' disimpan.',
            'data' => ['year' => $year, 'views' => (int) ($payload['views'] ?? 0), 'total' => count($daftar)],
        ]);
    }

    /** DELETE /api/admin/hki/{year} */
    public function hkiDestroy(Request $request, int $year): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        if (! $this->hki->deleteYear($year)) {
            return response()->json(['message' => 'Data HKI tahun ' . $year . ' tidak ditemukan.'], 404);
        }

        return response()->json(['message' => 'Data HKI tahun ' . $year . ' dihapus.']);
    }

    // ------------------------------------------------------------------
    // Publikasi
    // ------------------------------------------------------------------

    /** GET /api/admin/publikasi */
    public function publikasiIndex(Request $request): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $years = $this->content->get('publikasi', []);
        krsort($years);

        $data = [];

        foreach ($years as $year => $group) {
            $html = (string) ($group['content'] ?? '');
            $butirLi = substr_count($html, '<li');
            $jumlahBlok = count($group['blocks'] ?? []);

            $data[] = [
                'year' => (int) $year,
                'label' => $group['label'] ?? 'TAHUN ' . $year,
                'visitors' => (int) ($group['visitors'] ?? 0),
                // Dihitung dari blok bila ada; HTML lama (<li>) dipakai sebagai
                // cadangan supaya tahun lama tidak tampil "belum diisi" palsu.
                'items' => $jumlahBlok > 0 ? $this->countItems($group['blocks'] ?? []) : $butirLi,
                'blocks' => $jumlahBlok,
                'updated_at' => $group['updated_at'] ?? null,
            ];
        }

        return response()->json([
            'data' => $data,
            'meta' => ['total_tahun' => count($data)],
        ]);
    }

    /**
     * Jumlah "butir" di dalam blok: entri daftar + paragraf + judul.
     * Inilah angka yang ditampilkan di daftar tahun panel admin.
     */
    protected function countItems(array $blocks): int
    {
        $total = 0;

        foreach ($blocks as $blok) {
            if (! is_array($blok)) continue;

            $tipe = $blok['tipe'] ?? '';

            if ($tipe === 'daftar') {
                $total += count($blok['items'] ?? []);
            } elseif (in_array($tipe, ['paragraf', 'heading', 'tautan', 'gambar'], true)) {
                $total += 1;
            } elseif ($tipe === 'tabel') {
                $total += count($blok['rows'] ?? []);
            }
        }

        return $total;
    }

    /** GET /api/admin/publikasi/{year} */
    public function publikasiShow(Request $request, int $year): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $years = $this->content->get('publikasi', []);

        if (! isset($years[$year])) {
            return response()->json(['message' => 'Data publikasi tahun ' . $year . ' tidak ditemukan.'], 404);
        }

        return response()->json([
            'data' => [
                'year' => $year,
                'label' => $years[$year]['label'] ?? 'TAHUN ' . $year,
                'visitors' => (int) ($years[$year]['visitors'] ?? 0),
                'content' => $years[$year]['content'] ?? '',
                // Blok terstruktur untuk editor. Kalau belum ada, HTML lama
                // diubah otomatis supaya admin tidak perlu menyunting HTML.
                'blocks' => $years[$year]['blocks']
                    ?? \App\Support\HtmlToBlocks::convert((string) ($years[$year]['content'] ?? '')),
            ],
        ]);
    }

    /** POST /api/admin/publikasi/{year} */
    public function publikasiSave(Request $request, int $year): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $payload = $request->validate([
            'visitors' => ['nullable', 'integer', 'min:0'],
            'content' => ['nullable', 'string'],
            'label' => ['nullable', 'string', 'max:80'],
            'blocks' => ['nullable', 'array'],
        ]);

        $years = $this->content->get('publikasi', []);

        $years[$year] = [
            'label' => $payload['label'] ?? ($years[$year]['label'] ?? 'TAHUN ' . $year),
            'visitors' => (int) ($payload['visitors'] ?? $years[$year]['visitors'] ?? 0),
            // Konten disimpan sebagai blok; HTML lama dibiarkan sebagai
            // cadangan untuk tampilan yang belum mengenal blok.
            'content' => $years[$year]['content'] ?? '',
            'blocks' => $payload['blocks'] ?? ($years[$year]['blocks'] ?? []),
            'source_page_id' => $years[$year]['source_page_id'] ?? null,
            'updated_at' => now()->toIso8601String(),
        ];

        krsort($years);
        $this->content->put('publikasi', $years);

        return response()->json([
            'message' => 'Data publikasi tahun ' . $year . ' disimpan.',
            'data' => [
                'year' => $year,
                'label' => $years[$year]['label'] ?? 'TAHUN ' . $year,
                'items' => $this->countItems($years[$year]['blocks'] ?? []),
                'blocks' => count($years[$year]['blocks'] ?? []),
            ],
        ]);
    }

    // ------------------------------------------------------------------
    // Profil / halaman statis
    // ------------------------------------------------------------------

    /**
     * GET /api/admin/profil
     *
     * Halaman statis (profil, renstra, RIP, tupoksi, kontak) berasal dari
     * berkas resources/data, sedangkan teks yang disunting admin disimpan di
     * site_contents dengan kunci "halaman:<slug>". Yang dikirim di sini adalah
     * gabungannya, sehingga form admin selalu melihat isi yang sebenarnya tampil.
     */
    public function profilIndex(Request $request): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $pages = $this->halamanData();
        $data = [];

        foreach ($pages as $slug => $page) {
            $override = $this->content->get('halaman:' . $slug, null);
            $merged = is_array($override) ? array_replace_recursive($page, $override) : $page;

            $data[] = [
                'slug' => $slug,
                'heading' => $merged['heading'] ?? $slug,
                'visitors' => (int) ($merged['visitors'] ?? 0),
                'intro' => $merged['intro'] ?? [],
                'sections' => $merged['sections'] ?? [],
                'edited' => is_array($override),
            ];
        }

        return response()->json(['data' => $data]);
    }

    /** GET /api/admin/profil/{slug} */
    public function profilShow(Request $request, string $slug): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $pages = $this->halamanData();

        if (! isset($pages[$slug])) {
            return response()->json(['message' => 'Halaman ' . $slug . ' tidak ditemukan.'], 404);
        }

        $override = $this->content->get('halaman:' . $slug, null);
        $merged = is_array($override) ? array_replace_recursive($pages[$slug], $override) : $pages[$slug];

        // Halaman kontak & tupoksi menyimpan isi di dalam "contact" / "sections".
        // Tanpa ini form admin hanya melihat struktur kosong.
        $merged = $this->flatten($slug, $merged, $pages[$slug]);

        return response()->json([
            'data' => array_merge(['slug' => $slug], $merged),
        ]);
    }

    /**
     * Ubah isi berstruktur menjadi bentuk yang mudah disunting di form:
     * - kontak   : contact.* -> nama, jabatan, email (array), alamat, peta
     * - tupoksi  : sections  -> duties[], authorities[]
     */
    protected function flatten(string $slug, array $page, array $base): array
    {
        if ($slug === 'kontak') {
            $contact = array_replace_recursive($base['contact'] ?? [], $page['contact'] ?? []);
            $person = $contact['contact_person'] ?? [];

            return $page + [
                'contact' => $contact,
                'form' => [
                    'nama' => $person['name'] ?? '',
                    'jabatan' => $person['role'] ?? '',
                    'email' => implode(', ', $person['emails'] ?? []),
                    'alamat' => $contact['address']['lines'] ?? '',
                    'peta' => $contact['map']['link'] ?? '',
                ],
            ];
        }

        if ($slug === 'tupoksi') {
            $sections = $page['sections'] ?? $base['sections'] ?? [];

            return $page + [
                'form' => [
                    'duties' => $sections[0]['list'] ?? [],
                    'authorities' => $sections[1]['list'] ?? [],
                ],
            ];
        }

        return $page;
    }

    /** POST /api/admin/profil/{slug} */
    public function profilSave(Request $request, string $slug): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $pages = $this->halamanData();

        if (! isset($pages[$slug])) {
            return response()->json(['message' => 'Halaman ' . $slug . ' tidak ditemukan.'], 404);
        }

        $payload = $request->validate([
            'heading' => ['nullable', 'string', 'max:150'],
            'visitors' => ['nullable', 'integer', 'min:0'],
            'intro' => ['nullable', 'array'],
            'intro.*' => ['string'],
            // Kontak & tupoksi dikirim dari form khusus.
            'form' => ['nullable', 'array'],
            'form.nama' => ['nullable', 'string', 'max:150'],
            'form.jabatan' => ['nullable', 'string', 'max:150'],
            'form.email' => ['nullable', 'string', 'max:300'],
            'form.alamat' => ['nullable', 'string', 'max:1000'],
            'form.peta' => ['nullable', 'string', 'max:1000'],
            'form.duties' => ['nullable', 'array'],
            'form.authorities' => ['nullable', 'array'],
            'contact' => ['nullable', 'array'],
            'duties' => ['nullable', 'array'],
            'authorities' => ['nullable', 'array'],
            'sections' => ['nullable', 'array'],
            'translations' => ['nullable', 'array'],
            'translations.heading' => ['nullable', 'string', 'max:150'],
            'translations.intro' => ['nullable', 'array'],
            'translations.intro.*' => ['string'],
            'translations.sections' => ['nullable', 'array'],
        ]);

        $simpan = [
            'heading' => $payload['heading'] ?? $pages[$slug]['heading'] ?? $slug,
            'visitors' => (int) ($payload['visitors'] ?? $pages[$slug]['visitors'] ?? 0),
            'intro' => array_values($payload['intro'] ?? ($pages[$slug]['intro'] ?? [])),
        ];

        // Halaman biasa: bagian berjudul tetap bisa disunting.
        if (array_key_exists('sections', $payload) && is_array($payload['sections'])) {
            $simpan['sections'] = $payload['sections'];
        }

        // Kontak: susun ulang struktur yang dibaca halaman publik.
        if ($slug === 'kontak') {
            $form = $payload['form'] ?? [];
            $contact = array_replace_recursive($pages[$slug]['contact'] ?? [], $payload['contact'] ?? []);

            if ($form !== []) {
                $contact['contact_person'] = [
                    'name' => trim((string) ($form['nama'] ?? '')),
                    'role' => trim((string) ($form['jabatan'] ?? '')),
                    'emails' => array_values(array_filter(array_map(
                        'trim',
                        explode(',', (string) ($form['email'] ?? ''))
                    ))),
                ];
                $contact['address'] = [
                    'label' => $contact['address']['label'] ?? 'Alamat',
                    'lines' => trim((string) ($form['alamat'] ?? '')),
                ];
                $peta = trim((string) ($form['peta'] ?? ''));
                $contact['map'] = $peta === '' ? null : [
                    'title' => $contact['map']['title'] ?? 'Lokasi Pusat P2M Polibatam',
                    'link' => $peta,
                    'embed' => $peta,
                    'height' => $contact['map']['height'] ?? 520,
                ];
            }

            $contact['heading'] = $simpan['heading'];
            $contact['visitors'] = $simpan['visitors'];
            $simpan['contact'] = $contact;
            $simpan['sections'] = [];
        }

        // Tupoksi: dua daftar (tugas & kewenangan) disimpan sebagai sections.
        if ($slug === 'tupoksi') {
            $form = $payload['form'] ?? [];
            $duties = $form['duties'] ?? ($payload['duties'] ?? null);
            $authorities = $form['authorities'] ?? ($payload['authorities'] ?? null);

            if (is_array($duties) || is_array($authorities)) {
                $simpan['sections'] = [
                    [
                        'title' => $pages[$slug]['sections'][0]['title'] ?? 'Tugas dan Tanggung Jawab',
                        'paragraphs' => [],
                        'list' => array_values(array_filter(array_map('trim', $duties ?? []))),
                        'hrefs' => [],
                    ],
                    [
                        'title' => $pages[$slug]['sections'][1]['title'] ?? 'Kewenangan',
                        'paragraphs' => [],
                        'list' => array_values(array_filter(array_map('trim', $authorities ?? []))),
                        'hrefs' => [],
                    ],
                ];
            }
        }

        $this->content->put('halaman:' . $slug, $simpan);

        // Terjemahan Inggris disimpan terpisah di kolom translations;
        // data Indonesia di atas tidak tersentuh.
        if (isset($payload['translations']) && is_array($payload['translations'])) {
            $en = array_filter($payload['translations'], fn ($v) => $v !== null && $v !== '' && $v !== []);

            if ($en !== []) {
                $this->content->putTranslation('halaman:' . $slug, $en);
            }
        }

        // Kontak & tupoksi dibaca API-nya sendiri dari kunci terpisah.
        if ($slug === 'kontak') {
            $this->content->put('kontak', $simpan['contact']);
        }

        if ($slug === 'tupoksi') {
            $sections = $simpan['sections'] ?? [];

            $this->content->put('tupoksi', [
                'heading' => $simpan['heading'],
                'visitors' => $simpan['visitors'],
                'intro' => $simpan['intro'],
                'duties' => [
                    'title' => $sections[0]['title'] ?? 'Tugas dan Tanggung Jawab',
                    'items' => $sections[0]['list'] ?? [],
                ],
                'authorities' => [
                    'title' => $sections[1]['title'] ?? 'Kewenangan',
                    'items' => $sections[1]['list'] ?? [],
                ],
            ]);
        }

        return response()->json([
            'message' => 'Halaman ' . $slug . ' disimpan.',
            'data' => ['slug' => $slug, 'heading' => $simpan['heading']],
        ]);
    }

    // ------------------------------------------------------------------

    protected function halamanData(): array
    {
        $path = resource_path('data/halaman.php');

        if (! is_file($path)) {
            return [];
        }

        $data = require $path;

        return is_array($data) ? $data : [];
    }

    protected function admin(Request $request): ?array
    {
        return AuthApiController::adminFromToken($request->header('Authorization'));
    }

    protected function unauthorized(): JsonResponse
    {
        return response()->json(['message' => 'Tidak memiliki akses.'], 401);
    }
}

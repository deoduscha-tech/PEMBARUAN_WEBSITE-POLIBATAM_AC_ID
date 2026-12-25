<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\NewsRepository;
use App\Support\SiteSettings;
use App\Support\Terjemahan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * JSON API consumed by the Next.js front end.
 *
 * The Blade views and JSON API read the same database-backed repository.
 */
class NewsApiController extends Controller
{
    public function __construct(
        protected NewsRepository $news,
    ) {}

    /**
     * GET /api/berita
     *
     * Query params: limit (int), category (string), featured (bool),
     *               q (pencarian judul/isi), page (int), per_page (int).
     *
     * Tanpa `page`/`per_page`, semua berita dikembalikan sekaligus. Kalau salah
     * satunya dikirim, hasilnya dipotong per halaman dan `meta` memuat
     * page/last_page/per_page supaya komponen Pagination front end bisa bekerja.
     */
    public function index(Request $request): JsonResponse
    {
        $posts = $this->news->published();
        $lang = $request->query('lang', 'id');

        if ($request->filled('category')) {
            $posts = $posts->where('category', $request->string('category')->toString());
        }

        if ($request->boolean('featured')) {
            $posts = $posts->where('featured', true);
        }

        if ($request->filled('q')) {
            $term = mb_strtolower($request->string('q')->toString());
            $posts = $posts->filter(
                fn (array $post) => str_contains(mb_strtolower($post['title']), $term)
                    || str_contains(mb_strtolower((string) ($post['excerpt'] ?? '')), $term)
                    || str_contains(mb_strtolower((string) ($post['body'] ?? '')), $term)
            )->values();
        }

        $total = $posts->count();

        $meta = [
            'total' => $total,
            'categories' => $this->news->categories()->values(),
        ];

        $limit = $request->integer('limit');
        $perPage = $request->integer('per_page');

        if ($request->filled('page') || $perPage > 0) {
            $perPage = max(1, $perPage > 0 ? $perPage : 6);
            $lastPage = max(1, (int) ceil($total / $perPage));
            $page = min(max(1, $request->integer('page', 1)), $lastPage);

            $posts = $posts->forPage($page, $perPage)->values();

            $meta += [
                'page' => $page,
                'per_page' => $perPage,
                'last_page' => $lastPage,
                'from' => $total > 0 ? ($page - 1) * $perPage + 1 : 0,
                'to' => min($page * $perPage, $total),
            ];
        }

        if ($limit > 0) {
            $posts = $posts->take($limit)->values();
        }

        if ($lang === 'en') {
            $posts = $posts->map(fn (array $post) => Terjemahan::gabung($post, $post['translations'] ?? []))->values();
        }

        return response()->json([
            'data' => $posts->values(),
            'meta' => $meta,
        ]);
    }

    /**
     * GET /api/berita/{slug}
     */
    public function show(Request $request, string $slug): JsonResponse
    {
        $post = $this->news->find($slug);

        if ($post === null || ! ($post['published'] ?? true)) {
            return response()->json(['message' => 'Berita tidak ditemukan.'], 404);
        }

        $lang = $request->query('lang', 'id');
        $related = $this->news->related($post)->values();

        if ($lang === 'en') {
            $post = Terjemahan::gabung($post, $post['translations'] ?? []);
            $related = $related->map(fn (array $item) => Terjemahan::gabung($item, $item['translations'] ?? []))->values();
        }

        return response()->json([
            'data' => $post,
            'related' => $related,
        ]);
    }

    /**
     * GET /api/beranda
     *
     * Everything the landing page needs in a single request.
     */
    public function home(Request $request): JsonResponse
    {
        $lang = $request->query('lang', 'id');
        $settings = SiteSettings::all($lang);

        $sliderCount = max(1, (int) ($settings['home_posts_count'] ?? 5));
        $missedCount = max(1, (int) ($settings['missed_count'] ?? 4));
        $tickerCount = max(1, (int) ($settings['ticker_count'] ?? 5));

        $published = $this->news->published();

        $terjemahkan = function ($koleksi) use ($lang) {
            return $lang === 'en'
                ? $koleksi->map(fn (array $post) => Terjemahan::gabung($post, $post['translations'] ?? []))->values()
                : $koleksi->values();
        };

        return response()->json([
            // Slider & "You missed" mengikuti pilihan admin, bukan sekadar 4 terbaru.
            'featured' => $terjemahkan($this->news->slider($sliderCount)),
            'homePosts' => $terjemahkan($published),
            'tickerPosts' => $terjemahkan($published->take($tickerCount)),
            'latestPosts' => $terjemahkan($this->news->latest(4)),
            'popularPosts' => $terjemahkan($this->news->popular(4)),
            'trendingPosts' => $terjemahkan($this->news->popular(4)),
            'missedCards' => $terjemahkan($this->news->missed($missedCount)),
            // Teks yang bisa diubah dari panel admin.
            'settings' => $settings,
        ]);
    }

    /**
     * GET /api/laporan-tahunan
     *
     * PDF laporan disimpan di situs induk, jadi tautannya ditulis di sini.
     * Selama tautan kosong, front end menampilkan teks mati (bukan link rusak).
     */
    public function laporanTahunan(): JsonResponse
    {
        return response()->json([
            'reportYear' => '2025',
            'reportFile' => 'https://p2m.polibatam.ac.id/wp-content/uploads/2026/07/LAPORAN-TAHUNAN-P3M-POLIBATAM-TAHUN-2025.pdf',
            'title' => 'LAPORAN TAHUNAN P3M TAHUN 2025',
            'visitors' => 264,
            // The report narrative. Kept here so both front ends read the same
            // copy instead of duplicating the paragraphs in each one.
            'paragraphs' => [
                'Pusat Penelitian dan Pengabdian kepada Masyarakat (P3M) Politeknik Negeri Batam merupakan unit yang mengelola, memfasilitasi, dan mengembangkan kegiatan penelitian serta pengabdian kepada masyarakat sebagai implementasi Tri Dharma Perguruan Tinggi. Melalui kolaborasi dengan dosen, pusat kajian, pusat unggulan, dunia usaha, dunia industri, pemerintah, dan masyarakat, P3M berkomitmen menghasilkan riset yang inovatif, berkualitas, dan memberikan manfaat nyata bagi pembangunan nasional.',
                'Sepanjang tahun 2025, P3M berhasil menunjukkan kinerja yang sangat baik dengan penyelesaian 100% terhadap seluruh Indikator Kinerja Utama (IKU). Berbagai capaian strategis berhasil diraih, di antaranya 99 publikasi internasional, 163 pendaftaran Hak Kekayaan Intelektual (HKI), 79 luaran penelitian berbasis Project Based Learning (PBL) yang dimanfaatkan oleh industri, serta 29 kegiatan pengabdian kepada masyarakat yang melibatkan 233 dosen. Capaian tersebut mencerminkan komitmen P3M dalam memperkuat ekosistem riset, inovasi, hilirisasi teknologi, dan pengabdian yang berdampak bagi masyarakat serta mendukung peningkatan daya saing Politeknik Negeri Batam di tingkat nasional maupun internasional.',
                'P3M akan terus mendorong peningkatan kualitas penelitian, publikasi ilmiah bereputasi, perlindungan kekayaan intelektual, kemitraan strategis dengan industri, serta pengembangan inovasi yang berorientasi pada kebutuhan masyarakat dan pembangunan berkelanjutan.',
            ],
            'missedCards' => $this->news->latest(4)->values(),
        ]);
    }
}

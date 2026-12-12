<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\HkiRepository;
use App\Support\Laporan\PdfWriter;
use App\Support\Laporan\XlsxWriter;
use App\Support\NewsRepository;
use App\Support\SiteContentRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Laporan yang bisa diunduh dalam Excel (.xlsx) atau PDF.
 *
 *   GET /api/admin/laporan                         daftar jenis laporan
 *   GET /api/admin/laporan/{jenis}?format=xlsx|pdf&tahun=YYYY
 *
 * Jenis: statistik, hki, publikasi, berita.
 * Token login boleh dikirim lewat header Authorization ATAU parameter ?token=,
 * karena tautan unduhan diklik langsung oleh browser.
 */
class LaporanApiController extends Controller
{
    public function __construct(
        protected NewsRepository $news,
        protected HkiRepository $hki,
        protected SiteContentRepository $content,
    ) {}

    /** Daftar jenis laporan + tahun yang tersedia. */
    public function index(Request $request)
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $hkiYears = array_keys($this->hki->all());
        $publikasi = array_keys($this->content->get('publikasi', []));
        $berita = $this->news->all()->pluck('date')->map(fn($d) => (int) substr((string) $d, 0, 4));

        sort($hkiYears);
        sort($publikasi);

        return response()->json([
            'data' => [
                ['key' => 'statistik', 'nama' => 'Rekap Statistik', 'desc' => 'Ringkasan berita, pembaca, dan arsip HKI/publikasi.', 'tahun' => []],
                ['key' => 'berita', 'nama' => 'Daftar Berita', 'desc' => 'Seluruh berita beserta status, kategori, dan jumlah dibaca.', 'tahun' => $berita->unique()->sort()->values()->all()],
                ['key' => 'hki', 'nama' => 'Data HKI', 'desc' => 'Karya HKI per tahun: judul, jenis, pencipta, nomor.', 'tahun' => array_map('intval', $hkiYears)],
                ['key' => 'publikasi', 'nama' => 'Data Publikasi', 'desc' => 'Luaran publikasi per tahun.', 'tahun' => array_map('intval', $publikasi)],
            ],
        ]);
    }

    public function unduh(Request $request, string $jenis)
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $format = strtolower((string) $request->query('format', 'xlsx'));
        $tahun = $request->query('tahun');
        $tahun = $tahun === null || $tahun === '' ? null : (int) $tahun;

        if (! in_array($format, ['xlsx', 'pdf'], true)) {
            return response()->json(['message' => 'Format harus xlsx atau pdf.'], 422);
        }

        [$nama, $judul, $baris, $bobot, $sub] = match ($jenis) {
            'statistik' => $this->dataStatistik(),
            'berita' => $this->dataBerita($tahun),
            'hki' => $this->dataHki($tahun),
            'publikasi' => $this->dataPublikasi($tahun),
            default => [null, null, null, null, null],
        };

        if ($nama === null) {
            return response()->json(['message' => 'Jenis laporan tidak dikenal.'], 404);
        }

        $file = 'laporan-' . $jenis . ($tahun ? '-' . $tahun : '') . '-' . date('Ymd');

        if ($format === 'xlsx') {
            return (new XlsxWriter())->download(
                ucfirst($jenis),
                $judul,
                $baris,
                $file,
                ['Laporan' => ucfirst($jenis), 'Dicetak' => date('d/m/Y H:i')]
            );
        }

        $pdf = new PdfWriter('Laporan ' . match ($jenis) {
            'statistik' => 'Statistik',
            'berita' => 'Daftar Berita',
            'hki' => 'Data HKI',
            default => 'Data Publikasi',
        } . ($tahun ? ' Tahun ' . $tahun : ''), $sub . ' · Dicetak ' . date('d/m/Y H:i'));

        $pdf->tabel($judul, $baris, $bobot);

        return $pdf->download($file);
    }

    // ------------------------------------------------------------------
    // Penyusun data: [nama, judulKolom, baris, bobotKolom, subjudul]
    // ------------------------------------------------------------------

    protected function dataStatistik(): array
    {
        $posts = $this->news->all();
        $hki = $this->hki->all();
        $publikasi = $this->content->get('publikasi', []);

        $totalHki = 0;
        foreach ($hki as $group) {
            $totalHki += count($group['daftar'] ?? []);
        }

        $baris = [
            ['Total berita', $posts->count(), 'Seluruh berita di semua status'],
            ['Sudah terbit', $posts->where('published', true)->count(), 'Tampil di website'],
            ['Masih draf', $posts->where('published', false)->count(), 'Belum tampil'],
            ['Berita unggulan', $posts->where('featured', true)->count(), 'Ditandai unggulan'],
            ['Tampil di slider', $posts->where('show_in_slider', true)->count(), 'Slider beranda'],
            ['Tampil di kartu beranda', $posts->where('show_in_missed', true)->count(), 'Blok bawah beranda'],
            ['Total dibaca', (int) $posts->sum('views'), 'Akumulasi seluruh berita'],
            ['Rata-rata dibaca', $posts->count() > 0 ? (int) round($posts->sum('views') / $posts->count()) : 0, 'Per berita'],
            ['Tahun data HKI', count($hki), 'Tahun yang punya arsip'],
            ['Total karya HKI', $totalHki, 'Seluruh judul terdaftar'],
            ['Tahun data publikasi', count($publikasi), 'Tahun arsip publikasi'],
        ];

        return [
            'statistik',
            ['Keterangan', 'Jumlah', 'Catatan'],
            $baris,
            [0.34, 0.16, 0.5],
            'Rekap isi website Pusat P2M Polibatam',
        ];
    }

    protected function dataBerita(?int $tahun): array
    {
        $posts = $this->news->all()
            ->when($tahun, fn(Collection $c) => $c->filter(fn($p) => (int) substr((string) $p['date'], 0, 4) === $tahun))
            ->sortByDesc('date')
            ->values();

        $baris = $posts->map(fn($post, $i) => [
            $i + 1,
            $post['title'],
            $post['category'],
            explode(' ', (string) $post['date'])[0] ?: '-',
            $post['published'] ? 'Terbit' : 'Draf',
            $post['featured'] ? 'Ya' : '-',
            (int) $post['views'],
        ])->all();

        return [
            'berita',
            ['No', 'Judul', 'Kategori', 'Tanggal', 'Status', 'Unggulan', 'Dibaca'],
            $baris,
            [0.05, 0.42, 0.12, 0.12, 0.09, 0.11, 0.09],
            ($tahun ? 'Tahun ' . $tahun . ' · ' : '') . $posts->count() . ' berita',
        ];
    }

    protected function dataHki(?int $tahun): array
    {
        $semua = $this->hki->all();
        ksort($semua);

        $baris = [];
        $no = 1;

        foreach ($semua as $year => $group) {
            if ($tahun && (int) $year !== $tahun) continue;

            foreach ($group['daftar'] ?? [] as $row) {
                $baris[] = [
                    $no++,
                    $year,
                    $row['judul'] ?? '-',
                    $row['jenis'] ?? '-',
                    $row['pencipta'] ?? '-',
                    $row['nomor'] ?? '-',
                ];
            }
        }

        return [
            'hki',
            ['No', 'Tahun', 'Judul Karya', 'Jenis HKI', 'Pencipta', 'No. Permohonan'],
            $baris,
            [0.06, 0.08, 0.38, 0.18, 0.16, 0.14],
            ($tahun ? 'Tahun ' . $tahun . ' · ' : '') . count($baris) . ' karya',
        ];
    }

    protected function dataPublikasi(?int $tahun): array
    {
        $data = $this->content->get('publikasi', []);
        krsort($data);

        $baris = [];

        foreach ($data as $year => $group) {
            if ($tahun && (int) $year !== $tahun) continue;

            $butir = 0;
            foreach ($group['blocks'] ?? [] as $blok) {
                if (($blok['tipe'] ?? '') === 'daftar') {
                    $butir += count($blok['items'] ?? []);
                } elseif (in_array($blok['tipe'] ?? '', ['paragraf', 'heading'], true)) {
                    $butir += 1;
                }
            }

            if ($butir === 0) {
                $butir = substr_count((string) ($group['content'] ?? ''), '<li');
            }

            $baris[] = [
                (int) $year,
                $group['label'] ?? 'TAHUN ' . $year,
                $butir,
                (int) ($group['visitors'] ?? 0),
                ! empty($group['blocks']) || ! empty($group['content']) ? 'Terisi' : 'Kosong',
            ];
        }

        return [
            'publikasi',
            ['Tahun', 'Label', 'Jumlah Butir', 'Pengunjung', 'Status'],
            $baris,
            [0.12, 0.38, 0.18, 0.16, 0.16],
            ($tahun ? 'Tahun ' . $tahun . ' · ' : '') . count($baris) . ' tahun arsip',
        ];
    }

    // ------------------------------------------------------------------

    /** Token dari header Authorization atau parameter ?token= (unduhan). */
    protected function admin(Request $request): ?array
    {
        $header = $request->header('Authorization');

        if (! $header && $request->query('token')) {
            $header = 'Bearer ' . $request->query('token');
        }

        return AuthApiController::adminFromToken($header);
    }

    protected function unauthorized()
    {
        return response()->json(['message' => 'Tidak memiliki akses.'], 401);
    }
}

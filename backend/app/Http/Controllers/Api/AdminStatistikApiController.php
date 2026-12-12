<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\SiteContentRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Kelola halaman Statistik dari panel admin.
 *
 *   GET  /api/admin/statistik   -> daftar grafik (judul, id embed, ukuran)
 *   POST /api/admin/statistik   -> simpan seluruh daftar + judul halaman
 *
 * Grafik berasal dari Datawrapper. Admin cukup menempelkan ID grafiknya
 * (bagian akhir URL embed, mis. .../d5xu9/2/ -> id "d5xu9", versi 2), tanpa
 * menyentuh kode.
 */
class AdminStatistikApiController extends Controller
{
    public function __construct(protected SiteContentRepository $content) {}

    public function index(Request $request): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $data = $this->content->get('statistik', []);

        return response()->json([
            'data' => [
                'title' => $data['title'] ?? 'Statistik',
                'visitors' => (int) ($data['visitors'] ?? 0),
                'charts' => array_values(array_map(fn(array $chart) => [
                    'key' => (string) ($chart['key'] ?? ''),
                    'title' => (string) ($chart['title'] ?? ''),
                    'id' => (string) ($chart['id'] ?? ''),
                    'version' => (int) ($chart['version'] ?? 1),
                    'height' => (int) ($chart['height'] ?? 360),
                    'width' => (int) ($chart['width'] ?? 600),
                ], $data['charts'] ?? [])),
            ],
        ]);
    }

    public function save(Request $request): JsonResponse
    {
        if ($this->admin($request) === null) return $this->unauthorized();

        $payload = $request->validate([
            'title' => ['nullable', 'string', 'max:120'],
            'visitors' => ['nullable', 'integer', 'min:0'],
            'charts' => ['required', 'array'],
            'charts.*.key' => ['required', 'string', 'max:60'],
            'charts.*.title' => ['required', 'string', 'max:200'],
            // ID boleh kosong: artinya grafik disembunyikan dari halaman.
            'charts.*.id' => ['nullable', 'string', 'max:60'],
            'charts.*.version' => ['nullable', 'integer', 'min:1'],
            'charts.*.height' => ['nullable', 'integer', 'min:120', 'max:1200'],
            'charts.*.width' => ['nullable', 'integer', 'min:200', 'max:1600'],
        ], [
            'charts.*.title.required' => 'Setiap grafik harus punya judul.',
        ]);

        $charts = array_values(array_map(fn(array $chart) => [
            'key' => trim((string) $chart['key']),
            'title' => trim((string) $chart['title']),
            'id' => trim((string) ($chart['id'] ?? '')),
            'version' => (int) ($chart['version'] ?? 1),
            'height' => (int) ($chart['height'] ?? 360),
            'width' => (int) ($chart['width'] ?? 600),
        ], $payload['charts']));

        $this->content->put('statistik', [
            'title' => $payload['title'] ?? 'Statistik',
            'visitors' => (int) ($payload['visitors'] ?? 0),
            'charts' => $charts,
        ]);

        return response()->json([
            'message' => 'Statistik disimpan.',
            'data' => ['charts' => count($charts)],
        ]);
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

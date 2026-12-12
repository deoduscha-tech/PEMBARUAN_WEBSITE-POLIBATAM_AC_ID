<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\NewsImageStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Unggah gambar untuk panel admin.
 *
 *   POST /api/admin/upload  (multipart: file, folder=news|halaman)
 *
 * Dipakai pemilih gambar di form berita dan editor blok publikasi supaya admin
 * tidak perlu mencari URL gambar sendiri. Hasilnya berupa URL /storage/... yang
 * langsung bisa dipakai di form mana pun.
 */
class UploadApiController extends Controller
{
    public function __construct(protected NewsImageStorage $images) {}

    public function store(Request $request): JsonResponse
    {
        if (AuthApiController::adminFromToken($request->header('Authorization')) === null) {
            return response()->json(['message' => 'Tidak memiliki akses.'], 401);
        }

        $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ], [
            'file.required' => 'Pilih berkas gambar terlebih dahulu.',
            'file.mimes' => 'Format harus JPG, PNG, WEBP, atau GIF.',
            'file.max' => 'Ukuran gambar maksimal 5 MB.',
        ]);

        $url = $this->images->store($request->file('file'));

        return response()->json([
            'message' => 'Gambar berhasil diunggah.',
            'data' => ['url' => $url],
        ], 201);
    }
}

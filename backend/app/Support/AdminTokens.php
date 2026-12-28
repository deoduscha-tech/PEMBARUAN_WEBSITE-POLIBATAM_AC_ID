<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Daftar token admin yang masih berlaku.
 *
 * Dulu token bersifat stateless: setelah logout, token lama tetap diterima
 * karena hanya diperiksa tanda tangannya. Sekarang setiap token yang terbit
 * dicatat di tabel `admin_tokens`; logout mencabut (menghapus/menandai) barisnya
 * sehingga token itu langsung ditolak (401).
 */
class AdminTokens
{
    /** Catat token baru yang terbit saat login. */
    public static function issue(string $username, string $token): void
    {
        $issued = now();

        DB::table('admin_tokens')->insert([
            'jti' => self::jti($token),
            'username' => $username,
            'issued_at' => $issued,
            'expires_at' => $issued->copy()->addMinutes((int) config('admin.session_lifetime', 120)),
            'revoked_at' => null,
            'created_at' => $issued,
        ]);
    }

    /** Apakah token ini pernah dianggap sah (dan belum dicabut)? */
    public static function isActive(string $token): bool
    {
        try {
            $row = DB::table('admin_tokens')->where('jti', self::jti($token))->first();

            if ($row === null) {
                return false;
            }

            if ($row->revoked_at !== null) {
                return false;
            }

            // Token kedaluwarsa juga ditolak.
            if ($row->expires_at !== null && now()->greaterThan(\Illuminate\Support\Carbon::parse($row->expires_at))) {
                return false;
            }

            return true;
        } catch (\Throwable $e) {
            // Tabel belum ada (migrasi belum jalan) — tolak demi keamanan.
            return false;
        }
    }

    /** Cabut token (dipanggil saat logout). */
    public static function revoke(string $token): void
    {
        try {
            DB::table('admin_tokens')
                ->where('jti', self::jti($token))
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);
        } catch (\Throwable $e) {
            // Tabel belum ada — tidak ada yang perlu dicabut.
        }
    }

    /** Cabut semua token milik satu admin (mis. saat ganti sandi). */
    public static function revokeAllFor(string $username, ?string $exceptToken = null): void
    {
        try {
            $query = DB::table('admin_tokens')->where('username', $username)->whereNull('revoked_at');

            if ($exceptToken !== null) {
                $query->where('jti', '!=', self::jti($exceptToken));
            }

            $query->update(['revoked_at' => now()]);
        } catch (\Throwable $e) {
        }
    }

    /** Identitas unik token = sha256 dari string token utuh. */
    public static function jti(string $token): string
    {
        return hash('sha256', $token);
    }
}

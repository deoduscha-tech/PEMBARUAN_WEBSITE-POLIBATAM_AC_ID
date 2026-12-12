<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Kredensial admin yang bisa diubah dari panel.
 *
 * Kata sandi asal tetap dari config/admin.php (ADMIN_PASSWORD di .env). Begitu
 * admin mengganti kata sandi lewat panel, hash-nya disimpan di tabel settings
 * dan sejak itu nilai itulah yang dipakai — tanpa perlu menyentuh .env atau
 * me-restart server.
 */
class AdminCredentials
{
    public const PASSWORD_KEY = 'admin_password_hash';
    public const NAME_KEY = 'admin_display_name';

    /**
     * Apakah kata sandi cocok dengan yang tersimpan (hash di settings) atau,
     * kalau admin belum pernah mengganti, dengan nilai di config.
     */
    public static function checkPassword(string $plain): bool
    {
        $hash = self::value(self::PASSWORD_KEY);

        if ($hash !== null) {
            return Hash::check($plain, $hash);
        }

        return hash_equals((string) config('admin.password'), $plain);
    }

    /** Simpan kata sandi baru sebagai hash. */
    public static function setPassword(string $plain): void
    {
        self::put(self::PASSWORD_KEY, Hash::make($plain));
    }

    /** Kata sandi bawaan masih dipakai (belum pernah diganti dari panel). */
    public static function usesDefaultPassword(): bool
    {
        return self::value(self::PASSWORD_KEY) === null;
    }

    public static function displayName(): string
    {
        return self::value(self::NAME_KEY) ?: (string) (config('admin.name') ?: 'Administrator P3M');
    }

    public static function setDisplayName(string $name): void
    {
        self::put(self::NAME_KEY, trim($name));
    }

    public static function username(): string
    {
        return (string) config('admin.username');
    }

    /** Catat satu kali masuk (dipakai halaman Profil Admin). */
    public static function recordLogin(string $username, ?string $ip = null): void
    {
        try {
            DB::table('admin_logins')->insert([
                'username' => $username,
                'ip_address' => $ip,
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            // Tabel belum ada (migrasi belum jalan) — jangan gagalkan login.
        }
    }

    public static function lastLogin(string $username): ?string
    {
        try {
            return DB::table('admin_logins')
                ->where('username', $username)
                ->latest('created_at')
                ->value('created_at');
        } catch (\Throwable $e) {
            return null;
        }
    }

    protected static function value(string $key): ?string
    {
        try {
            $value = DB::table('settings')->where('key', $key)->value('value');

            return $value === null || $value === '' ? null : (string) $value;
        } catch (\Throwable $e) {
            return null;
        }
    }

    protected static function put(string $key, string $value): void
    {
        DB::table('settings')->updateOrInsert(
            ['key' => $key],
            ['value' => $value, 'updated_at' => now(), 'created_at' => now()]
        );
    }
}

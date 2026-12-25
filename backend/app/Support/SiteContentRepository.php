<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class SiteContentRepository
{
    public function get(string $key, mixed $default = null, string $lang = 'id'): mixed
    {
        $row = DB::table('site_contents')->where('key', $key)->first(['value', 'translations']);

        if ($row === null) {
            return $default;
        }

        $value = json_decode((string) $row->value, true);

        if ($lang !== 'en') {
            return $value;
        }

        // Terjemahan disimpan per kunci konten di kolom translations, mis.
        // {"halaman:profil": {"heading": "...", "intro": [...]}}.
        $semua = Terjemahan::decode($row->translations ?? null);
        $en = Terjemahan::get($semua, $key);

        if ($en === [] || ! is_array($value)) {
            return $value;
        }

        return Terjemahan::gabung($value, $en);
    }

    public function put(string $key, mixed $value): void
    {
        DB::table('site_contents')->updateOrInsert(
            ['key' => $key],
            ['value' => json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 'updated_at' => now(), 'created_at' => now()],
        );
    }

    /** Simpan terjemahan Inggris untuk satu kunci konten. */
    public function putTranslation(string $key, array $terjemahan): void
    {
        $row = DB::table('site_contents')->where('key', $key)->first(['translations']);

        $semua = Terjemahan::decode($row->translations ?? null);
        $semua[$key] = $terjemahan;

        DB::table('site_contents')->where('key', $key)->update([
            'translations' => json_encode($semua, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'updated_at' => now(),
        ]);
    }
}

<?php

namespace App\Support;

/**
 * Utilitas pengambilan terjemahan dari kolom JSON `translations`.
 *
 * Semua konten disimpan dengan bahasa asli (Indonesia) di kolom utama, dan
 * terjemahan Inggris ada di kolom `translations` dengan bentuk yang sama.
 *
 * Aturannya: bila terjemahan untuk kunci tertentu ada dan tidak kosong, pakai;
 * bila belum diisi, pakai teks Indonesia (fallback), sehingga halaman tidak
 * pernah menampilkan bagian kosong.
 */
class Terjemahan
{
    /** Ambil seluruh terjemahan (array) dari nilai JSON mentah. */
    public static function decode(?string $json): array
    {
        if ($json === null || $json === '') {
            return [];
        }

        $data = json_decode($json, true);

        return is_array($data) ? $data : [];
    }

    /**
     * Gabungkan terjemahan ke dalam data asli.
     *
     * @param  array<string, mixed>  $asli      data Indonesia
     * @param  array<string, mixed>  $terjemahan data Inggris (boleh kosong)
     * @return array<string, mixed>
     */
    public static function gabung(array $asli, array $terjemahan): array
    {
        $hasil = $asli;

        foreach ($terjemahan as $kunci => $nilai) {
            if (is_array($nilai)) {
                // Array terjemahan selalu menggantikan nilai aslinya bila berisi.
                if ($nilai !== []) {
                    $hasil[$kunci] = $nilai;
                }
            } elseif ($nilai !== null && $nilai !== '') {
                $hasil[$kunci] = $nilai;
            }
        }

        return $hasil;
    }

    /**
     * Ambil terjemahan untuk satu bagian dari array terjemahan lengkap.
     * contoh: get($semua, 'profil') -> terjemahan halaman profil.
     */
    public static function get(array $semua, string $kunci): array
    {
        $nilai = $semua[$kunci] ?? [];

        return is_array($nilai) ? $nilai : [];
    }
}

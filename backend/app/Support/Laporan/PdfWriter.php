<?php

namespace App\Support\Laporan;

use Illuminate\Http\Response;

/**
 * Penulis berkas PDF tanpa library tambahan.
 *
 * Memakai font inti PDF (Helvetica/Helvetica-Bold) sehingga tidak perlu
 * menyertakan berkas font. Teks di-encode ke Windows-1252 karena font inti
 * hanya mengenal encoding itu — karakter non-ASCII (é, á) diganti huruf
 * terdekat, sedangkan em dash dan tanda kutip "pintar" dipetakan ke versi ASCII
 * supaya tidak muncul karakter aneh.
 *
 * Hasilnya dokumen multi-halaman dengan kop laporan, tabel bergaris, dan
 * nomor halaman — cukup untuk laporan statistik/HKI/publikasi.
 */
class PdfWriter
{
    /** A4 dalam satuan poin. */
    public const LEBAR = 595.28;
    public const TINGGI = 841.89;

    protected const MARGIN_X = 42;
    protected const MARGIN_TOP = 42;
    protected const MARGIN_BOTTOM = 54;

    protected array $halaman = [];
    protected string $isi = '';
    protected float $y;
    protected string $judul;
    protected string $subjudul;

    public function __construct(string $judul, string $subjudul = '')
    {
        $this->judul = $judul;
        $this->subjudul = $subjudul;
        $this->halamanBaru();
    }

    // ------------------------------------------------------------------
    // Elemen
    // ------------------------------------------------------------------

    public function teks(string $teks, float $ukuran = 10, bool $tebal = false, ?float $x = null): void
    {
        $this->pastikanRuang($ukuran + 6);

        $font = $tebal ? 'F2' : 'F1';
        $x ??= self::MARGIN_X;

        $this->isi .= sprintf(
            "BT /%s %.2f Tf %.2f %.2f Td (%s) Tj ET\n",
            $font,
            $ukuran,
            $x,
            $this->y,
            $this->escape($teks)
        );

        $this->y -= $ukuran + 5;
    }

    public function teksKanan(string $teks, float $ukuran = 9, bool $tebal = false): void
    {
        $lebar = $this->lebarTeks($teks, $ukuran, $tebal);
        $this->teks($teks, $ukuran, $tebal, self::LEBAR - self::MARGIN_X - $lebar);
    }

    public function garis(?float $y = null, float $tebal = 0.6): void
    {
        $y ??= $this->y + 6;
        $this->isi .= sprintf(
            "%.2f w %.2f %.2f m %.2f %.2f l S\n",
            $tebal,
            self::MARGIN_X,
            $y,
            self::LEBAR - self::MARGIN_X,
            $y
        );
        $this->y = $y - 12;
    }

    public function jarak(float $tinggi = 10): void
    {
        $this->y -= $tinggi;
    }

    /**
     * Tabel dengan lebar kolom proporsional (0..1).
     *
     * @param array<int, string> $judul
     * @param array<int, array>  $baris
     * @param array<int, float>  $bobot
     */
    public function tabel(array $judul, array $baris, array $bobot = []): void
    {
        $lebarTotal = self::LEBAR - (self::MARGIN_X * 2);
        $bobot = $bobot ?: array_fill(0, count($judul), 1 / max(1, count($judul)));
        $jumlahBobot = array_sum($bobot) ?: 1;
        $lebar = array_map(fn($b) => ($b / $jumlahBobot) * $lebarTotal, $bobot);

        $this->headerTabel($judul, $lebar);

        foreach ($baris as $index => $isi) {
            $this->barisTabel(array_values($isi), $lebar, $index % 2 === 1);
        }

        $this->barisTabelAtas($lebar);
        $this->jarak(12);
    }

    protected function headerTabel(array $judul, array $lebar): void
    {
        // Judul kolom juga dibungkus supaya tidak terpotong.
        $terbungkus = [];
        $maksBaris = 1;

        foreach ($judul as $i => $teks) {
            $terbungkus[$i] = $this->bungkus((string) $teks, ($lebar[$i] ?? 60) - 8, 8.5, true);
            $maksBaris = max($maksBaris, count($terbungkus[$i]));
        }

        $tinggi = 12 * $maksBaris + 8;

        // Pindah halaman DULU, baru tulis — kalau tidak, baris terakhir
        // meluber ke halaman berikutnya lalu tertimpa (dan hilang).
        $this->pastikanRuang($tinggi + 30);

        $this->isi .= sprintf("0.83 0.86 0.90 rg %.2f %.2f %.2f %.2f re f\n", self::MARGIN_X, $this->y - 6, array_sum($lebar), $tinggi);
        $this->isi .= "0 0 0 rg\n";

        $x = self::MARGIN_X;

        foreach ($terbungkus as $i => $potongan) {
            foreach ($potongan as $n => $teks) {
                $this->isi .= sprintf(
                    "BT /F2 8.5 Tf %.2f %.2f Td (%s) Tj ET\n",
                    $x + 4,
                    $this->y + 2 - ($n * 11.5),
                    $this->escape($teks)
                );
            }

            $x += $lebar[$i];
        }

        $this->y -= $tinggi;
        $this->barisTabelAtas($lebar);
    }

    protected function barisTabel(array $isi, array $lebar, bool $belang): void
    {
        // Teks panjang dibungkus ke beberapa baris dalam sel yang sama.
        $maksBaris = 1;
        $terbungkus = [];

        foreach (array_values($isi) as $i => $nilai) {
            $terbungkus[$i] = $this->bungkus((string) $nilai, ($lebar[$i] ?? 60) - 8, 8.5);
            $maksBaris = max($maksBaris, count($terbungkus[$i]));
        }

        $barisTinggi = 12 * $maksBaris + 4;

        // Wajib sebelum menulis: kalau tidak, baris menyeberangi batas halaman.
        $this->pastikanRuang($barisTinggi + 8);

        if ($belang) {
            $this->isi .= sprintf("0.96 0.97 0.99 rg %.2f %.2f %.2f %.2f re f\n0 0 0 rg\n", self::MARGIN_X, $this->y - 4, array_sum($lebar), $barisTinggi);
        }

        $x = self::MARGIN_X;

        foreach ($terbungkus as $i => $potongan) {
            if (! isset($lebar[$i])) continue;

            foreach ($potongan as $n => $teks) {
                $this->isi .= sprintf(
                    "BT /F1 8.5 Tf %.2f %.2f Td (%s) Tj ET\n",
                    $x + 4,
                    $this->y + 1 - ($n * 11.5),
                    $this->escape($teks)
                );
            }

            $x += $lebar[$i];
        }

        $this->y -= $barisTinggi;
    }

    /** Pecah teks menjadi baris-baris selebar kolom. */
    protected function bungkus(string $teks, float $lebar, float $ukuran, bool $tebal = false): array
    {
        $perKarakter = $ukuran * ($tebal ? 0.56 : 0.5);
        $maks = max(4, (int) floor($lebar / $perKarakter));

        $kata = preg_split('/\s+/', trim($teks)) ?: [''];
        $hasil = [];
        $baris = '';

        foreach ($kata as $k) {
            if ($baris === '') {
                $baris = $k;
            } elseif (mb_strlen($baris) + 1 + mb_strlen($k) <= $maks) {
                $baris .= ' ' . $k;
            } else {
                $hasil[] = $baris;
                $baris = $k;
            }

            // Kata yang lebih panjang dari kolom dipotong paksa.
            while (mb_strlen($baris) > $maks) {
                $hasil[] = mb_substr($baris, 0, $maks);
                $baris = mb_substr($baris, $maks);
            }
        }

        if ($baris !== '') $hasil[] = $baris;

        $hasil = $hasil === [] ? [''] : $hasil;

        // Kata tunggal yang masih terpecah (mis. "Unggula"/"n") dipendekkan,
        // bukan dipecah dua baris yang membingungkan.
        if (count($hasil) > 1 && $this->jumlahKata($teks) === 1) {
            return [mb_substr(implode('', $hasil), 0, max(3, $maks))];
        }

        return $hasil;
    }

    protected function jumlahKata(string $teks): int
    {
        return count(preg_split('/\s+/', trim($teks)) ?: []);
    }

    protected function barisTabelAtas(array $lebar): void
    {
        $this->isi .= sprintf("0.75 0.75 0.75 RG 0.4 w %.2f %.2f m %.2f %.2f l S\n", self::MARGIN_X, $this->y + 6, self::MARGIN_X + array_sum($lebar), $this->y + 6);
    }

    // ------------------------------------------------------------------
    // Halaman & keluaran
    // ------------------------------------------------------------------

    protected function pastikanRuang(float $butuh): void
    {
        if ($this->y - $butuh < self::MARGIN_BOTTOM) {
            $this->halamanBaru();
        }
    }

    protected function halamanBaru(): void
    {
        if ($this->isi !== '') {
            $this->halaman[] = $this->isi;
        }

        $this->isi = '';
        $this->y = self::TINGGI - self::MARGIN_TOP;

        // Kop halaman pertama saja.
        if (count($this->halaman) === 0) {
            $this->isi .= "0.07 0.40 0.82 rg 0 0 0 rg\n";
            $this->teks('PUSAT PENELITIAN DAN PENGABDIAN KEPADA MASYARAKAT', 9, true);
            $this->teks('Politeknik Negeri Batam', 9);
            $this->garis($this->y + 4, 1);
            $this->jarak(6);
            $this->teks($this->judul, 16, true);
            if ($this->subjudul !== '') {
                $this->teks($this->subjudul, 9.5);
            }
            $this->jarak(8);
        }
    }

    public function selesai(): string
    {
        if ($this->isi !== '') {
            $this->halaman[] = $this->isi;
            $this->isi = '';
        }

        $total = count($this->halaman);

        $objects = [];
        // 1: Catalog, 2: Pages, 3: Font F1, 4: F2, lalu tiap halaman 2 objek.
        $objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
        $objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
        $objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";

        $kids = [];
        $nomor = 5;

        foreach ($this->halaman as $index => $isiHalaman) {
            $streamNomor = $nomor;
            $pageNomor = $nomor + 1;

            // Nomor halaman di kaki dokumen.
            $kaki = sprintf(
                "BT /F1 8 Tf %.2f %.2f Td (%s) Tj ET\n",
                self::LEBAR - self::MARGIN_X - 60,
                24,
                $this->escape('Halaman ' . ($index + 1) . ' / ' . $total)
            );

            $stream = $isiHalaman . $kaki;

            $objects[$streamNomor] = "<< /Length " . strlen($stream) . " >>\nstream\n" . $stream . "\nendstream";
            $objects[$pageNomor] = sprintf(
                "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents %d 0 R >>",
                self::LEBAR,
                self::TINGGI,
                $streamNomor
            );

            $kids[] = $pageNomor . ' 0 R';
            $nomor += 2;
        }

        $objects[2] = "<< /Type /Pages /Count " . $total . " /Kids [" . implode(' ', $kids) . "] >>";
        ksort($objects);

        $pdf = "%PDF-1.4\n";
        $offset = [];

        foreach ($objects as $n => $isi) {
            $offset[$n] = strlen($pdf);
            $pdf .= $n . " 0 obj\n" . $isi . "\nendobj\n";
        }

        $xref = strlen($pdf);
        $pdf .= "xref\n0 " . (count($objects) + 1) . "\n0000000000 65535 f \n";

        foreach ($offset as $n => $pos) {
            $pdf .= sprintf("%010d 00000 n \n", $pos);
        }

        $pdf .= "trailer\n<< /Size " . (count($objects) + 1) . " /Root 1 0 R >>\nstartxref\n" . $xref . "\n%%EOF";

        return $pdf;
    }

    public function download(string $namaFile): Response
    {
        return response($this->selesai(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="' . $namaFile . '.pdf"',
            'Cache-Control' => 'no-store',
        ]);
    }

    // ------------------------------------------------------------------
    // Utilitas teks
    // ------------------------------------------------------------------

    /** Perkiraan lebar teks (rata-rata 0.5em untuk Helvetica). */
    protected function lebarTeks(string $teks, float $ukuran, bool $tebal = false): float
    {
        return mb_strlen($teks) * $ukuran * ($tebal ? 0.56 : 0.5);
    }

    protected function potong(string $teks, float $lebar, float $ukuran, bool $tebal = false): string
    {
        $maks = max(3, (int) floor($lebar / ($ukuran * ($tebal ? 0.56 : 0.5))));

        return mb_strlen($teks) > $maks ? mb_substr($teks, 0, $maks - 1) . '…' : $teks;
    }

    /** Escape PDF + petakan karakter Unicode umum ke ASCII. */
    protected function escape(string $teks): string
    {
        $ganti = [
            '—' => '-',
            '–' => '-',
            '…' => '...',
            '•' => '-',
            '“' => '"',
            '”' => '"',
            '‘' => "'",
            '’' => "'",
            'é' => 'e',
            'è' => 'e',
            'á' => 'a',
            'à' => 'a',
            'ó' => 'o',
            'ö' => 'o',
            'ü' => 'u',
            'ñ' => 'n',
            'ç' => 'c',
        ];

        $teks = strtr($teks, $ganti);
        $teks = preg_replace('/[^\x20-\x7E]/', '', $teks) ?? $teks;

        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $teks);
    }
}

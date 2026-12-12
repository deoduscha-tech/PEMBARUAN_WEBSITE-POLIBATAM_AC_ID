<?php

namespace App\Support\Laporan;

use Illuminate\Http\Response;
use ZipArchive;

/**
 * Penulis berkas Excel (.xlsx) tanpa library tambahan.
 *
 * Berkas .xlsx sebenarnya hanya arsip ZIP berisi beberapa berkas XML. Dengan
 * menuliskannya langsung, backend tidak bergantung pada paket pihak ketiga dan
 * hasilnya tetap bisa dibuka Excel, LibreOffice, maupun Google Sheets.
 */
class XlsxWriter
{
    /**
     * @param  array<int, string>      $judul  baris judul kolom
     * @param  array<int, array>       $baris  isi tabel
     * @param  string                  $nama   nama lembar (sheet)
     * @return string                          isi biner .xlsx
     */
    public function build(string $nama, array $judul, array $baris, array $meta = []): string
    {
        $tmp = tempnam(sys_get_temp_dir(), 'xlsx');

        $zip = new ZipArchive();
        $zip->open($tmp, ZipArchive::OVERWRITE);

        $zip->addFromString('[Content_Types].xml', $this->contentTypes());
        $zip->addFromString('_rels/.rels', $this->rels());
        $zip->addFromString('xl/workbook.xml', $this->workbook($nama));
        $zip->addFromString('xl/_rels/workbook.xml.rels', $this->workbookRels());
        $zip->addFromString('xl/styles.xml', $this->styles());
        $zip->addFromString('xl/worksheets/sheet1.xml', $this->sheet($judul, $baris, $meta));

        $zip->close();

        $isi = (string) file_get_contents($tmp);
        @unlink($tmp);

        return $isi;
    }

    /** Respons unduhan untuk admin. */
    public function download(string $nama, array $judul, array $baris, string $namaFile, array $meta = []): Response
    {
        return response($this->build($nama, $judul, $baris, $meta), 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="' . $namaFile . '.xlsx"',
            'Cache-Control' => 'no-store',
        ]);
    }

    // ------------------------------------------------------------------

    protected function contentTypes(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            . '</Types>';
    }

    protected function rels(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '</Relationships>';
    }

    protected function workbook(string $nama): string
    {
        $nama = htmlspecialchars(mb_substr($nama, 0, 30), ENT_QUOTES | ENT_XML1);

        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            . 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets><sheet name="' . $nama . '" sheetId="1" r:id="rId1"/></sheets>'
            . '</workbook>';
    }

    protected function workbookRels(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            . '</Relationships>';
    }

    /** Gaya: 0 normal, 1 judul tabel (tebal, latar biru), 2 judul laporan. */
    protected function styles(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<fonts count="3">'
            . '<font><sz val="11"/><name val="Calibri"/></font>'
            . '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
            . '<font><b/><sz val="14"/><name val="Calibri"/></font>'
            . '</fonts>'
            . '<fills count="3">'
            . '<fill><patternFill patternType="none"/></fill>'
            . '<fill><patternFill patternType="gray125"/></fill>'
            . '<fill><patternFill patternType="solid"><fgColor rgb="FF1266D2"/><bgColor indexed="64"/></patternFill></fill>'
            . '</fills>'
            . '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
            . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            . '<cellXfs count="3">'
            . '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
            . '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
            . '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
            . '</cellXfs>'
            . '</styleSheet>';
    }

    protected function sheet(array $judul, array $baris, array $meta): string
    {
        $rows = [];
        $r = 1;

        // Baris keterangan di atas tabel.
        foreach ($meta as $label => $nilai) {
            $rows[] = '<row r="' . $r . '">'
                . $this->cell('A' . $r, (string) $label, 0)
                . $this->cell('B' . $r, (string) $nilai, 0)
                . '</row>';
            $r++;
        }

        if ($meta !== []) {
            $r++; // satu baris kosong
        }

        // Judul kolom
        $kolom = [];
        foreach ($judul as $index => $teks) {
            $kolom[] = $this->cell($this->kolom($index) . $r, (string) $teks, 1);
        }
        $rows[] = '<row r="' . $r . '">' . implode('', $kolom) . '</row>';
        $r++;

        // Isi
        foreach ($baris as $isi) {
            $cells = [];
            foreach (array_values($isi) as $index => $nilai) {
                $cells[] = is_numeric($nilai)
                    ? '<c r="' . $this->kolom($index) . $r . '"><v>' . $nilai . '</v></c>'
                    : $this->cell($this->kolom($index) . $r, (string) $nilai, 0);
            }
            $rows[] = '<row r="' . $r . '">' . implode('', $cells) . '</row>';
            $r++;
        }

        // Lebar kolom kasar supaya tabel langsung terbaca.
        $lebar = '<cols>';
        foreach ($judul as $index => $teks) {
            $w = max(12, min(60, mb_strlen((string) $teks) + 12));
            $lebar .= '<col min="' . ($index + 1) . '" max="' . ($index + 1) . '" width="' . $w . '" customWidth="1"/>';
        }
        $lebar .= '</cols>';

        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . $lebar
            . '<sheetData>' . implode('', $rows) . '</sheetData>'
            . '</worksheet>';
    }

    protected function cell(string $ref, string $teks, int $style): string
    {
        $teks = htmlspecialchars($teks, ENT_QUOTES | ENT_XML1);

        return '<c r="' . $ref . '" t="inlineStr" s="' . $style . '"><is><t xml:space="preserve">' . $teks . '</t></is></c>';
    }

    /** 0 -> A, 25 -> Z, 26 -> AA */
    protected function kolom(int $index): string
    {
        $huruf = '';
        $n = $index;

        do {
            $huruf = chr(65 + ($n % 26)) . $huruf;
            $n = intdiv($n, 26) - 1;
        } while ($n >= 0);

        return $huruf;
    }
}

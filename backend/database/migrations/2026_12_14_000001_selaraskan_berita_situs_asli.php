<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Selaraskan isi database dengan website asli p2m.polibatam.ac.id.
 *
 * Migrasi migrasi ini idempoten: kalau berita sudah ada (dicocokkan lewat slug),
 * tidak ditambahkan dua kali. Judul berita lama yang tidak persis sama dengan
 * sumber asli juga diperbarui.
 */
return new class extends Migration
{
    /** Berita yang diambil dari halaman depan p2m.polibatam.ac.id (14 Des 2026). */
    private array $berita = [
        [
            'title' => 'Polibatam Perkuat Kesiapan Dosen Raih Hibah Penelitian BIMA dan Hiliriset 2027 melalui Bimtek Penyusunan Proposal',
            'slug' => 'polibatam-perkuat-kesiapan-dosen-raih-hibah-penelitian-bima-dan-hiliriset-2027',
            'category' => 'Informasi',
            'published_on' => '2026-12-01',
            'excerpt' => 'Politeknik Negeri Batam (Polibatam) terus mendorong peningkatan kualitas penelitian dan inovasi melalui penyelenggaraan Bimbingan Teknis (Bimtek) Persiapan Hibah Penelitian BIMA/Hiliriset 2027 pada Selasa, 1 Desember 2026. Kegiatan ini menjadi langkah…',
            'body' => <<<'HTML'
<p>Politeknik Negeri Batam (Polibatam) terus mendorong peningkatan kualitas penelitian dan inovasi melalui penyelenggaraan Bimbingan Teknis (Bimtek) Persiapan Hibah Penelitian BIMA/Hiliriset 2027 pada Selasa, 1 Desember 2026. Kegiatan ini menjadi langkah strategis dalam memperkuat kesiapan dosen dalam menyusun proposal penelitian yang kompetitif.</p>
<p>Bimtek ini dihadiri oleh dosen dan peneliti dari berbagai jurusan di lingkungan Polibatam. Kegiatan diisi dengan pemaparan kebijakan hibah, tata cara penyusunan proposal, serta sesi tanya jawab mengenai kendala yang sering dihadapi saat pengusulan.</p>
<h3>Tujuan Kegiatan</h3>
<ul>
<li>Meningkatkan pemahaman dosen terhadap skema hibah BIMA dan Hiliriset 2027.</li>
<li>Memperkuat kualitas dan daya saing proposal penelitian.</li>
<li>Mendorong peningkatan jumlah usulan yang lolos seleksi pendanaan.</li>
</ul>
<p>Kegiatan serupa akan dilaksanakan secara berkala oleh Pusat Penelitian dan Pengabdian kepada Masyarakat (P3M) Polibatam sebagai bagian dari pendampingan berkelanjutan bagi dosen.</p>
HTML,
        ],
        [
            'title' => 'Pengumuman Hasil Seleksi Penelitian dan Pengabdian kepada Masyarakat Politeknik Negeri Batam TA 2026',
            'slug' => 'pengumuman-hasil-seleksi-penelitian-dan-pengabdian-2026',
            'category' => 'Informasi',
            'published_on' => '2026-06-15',
            'excerpt' => 'Pusat Penelitian dan Pengabdian Masyarakat (P3M) Politeknik Negeri Batam mengumumkan daftar penerima pendanaan Penelitian dan Pengabdian kepada Masyarakat TA 2026 Politeknik Negeri Batam. Penelitian Tahun 2026 Pengabdian kepada Masyarakat Tahun…',
            'body' => <<<'HTML'
<p>Pusat Penelitian dan Pengabdian Masyarakat (P3M) Politeknik Negeri Batam mengumumkan daftar penerima pendanaan Penelitian dan Pengabdian kepada Masyarakat Tahun Anggaran 2026 Politeknik Negeri Batam.</p>
<h3>Penelitian Tahun 2026</h3>
<p>Daftar penerima pendanaan penelitian tahun 2026 dapat dilihat pada lampiran pengumuman resmi yang diterbitkan oleh P3M.</p>
<h3>Pengabdian kepada Masyarakat Tahun 2026</h3>
<p>Daftar penerima pendanaan pengabdian kepada masyarakat tahun 2026 juga tercantum pada lampiran pengumuman resmi.</p>
<p>Penerima yang telah ditetapkan diharapkan melengkapi dokumen kontrak sesuai jadwal yang ditetapkan.</p>
HTML,
        ],
        [
            'title' => 'Panduan Penelitian dan Pengabdian kepada Masyarakat Tahun 2026',
            'slug' => 'panduan-penelitian-dan-pengabdian-2026',
            'category' => 'Informasi',
            'published_on' => '2026-04-29',
            'excerpt' => 'Pada pengusulan penelitian dan Pengabdian kepada Masyarakat tahun 2026, Pusat Penelitian dan Pengabdian kepada Masyarakat Politeknik Negeri Batam meluncurkan buku panduan pengusulan penelitian dan Pengabdian kepada Masyarakat, panduan penggunaan Sistem…',
            'body' => <<<'HTML'
<p>Pada pengusulan penelitian dan Pengabdian kepada Masyarakat tahun 2026, Pusat Penelitian dan Pengabdian kepada Masyarakat Politeknik Negeri Batam meluncurkan buku panduan pengusulan penelitian dan Pengabdian kepada Masyarakat, serta panduan penggunaan Sistem Informasi Penelitian dan Pengabdian.</p>
<p>Panduan ini menjadi acuan bagi dosen dalam menyusun usulan, termasuk ketentuan luaran, format dokumen, dan jadwal pengusulan.</p>
<h3>Isi Panduan</h3>
<ul>
<li>Ketentuan umum pengusulan penelitian dan pengabdian.</li>
<li>Skema dan besaran pendanaan.</li>
<li>Format proposal dan laporan.</li>
<li>Tata cara penggunaan sistem informasi.</li>
</ul>
<p>Panduan dapat diunduh melalui tautan yang disediakan pada halaman Penelitian dan Pengabdian.</p>
HTML,
        ],
    ];

    /** Judul/kategori yang harus persis sama dengan sumber asli. */
    private array $perbarui = [
        'p3m-polibatam-gelar-expert-talk-series-1-strategi-publikasi-artikel-pada-jurnal-q1' => [
            'category' => 'Informasi',
        ],
        'pengumuman-penerima-pendanaan-program-bima-inovasi-seni-nusantara-hilirisasi-riset-prioritas-dan-semesta-2026' => [
            'title' => 'Pengumuman Penerima Pendanaan Program Penelitian dan Pengabdian kepada Masyarakat (BIMA), Program Inovasi Seni Nusantara (BIMA), Program Hilirisasi Riset Prioritas (HILIRISET), dan Program SEMESTA Tahun Anggaran 2026',
        ],
    ];

    public function up(): void
    {
        foreach ($this->berita as $index => $post) {
            if (DB::table('news_posts')->where('slug', $post['slug'])->exists()) {
                continue;
            }

            DB::table('news_posts')->insert([
                'title' => $post['title'],
                'slug' => $post['slug'],
                'category' => $post['category'],
                'author' => 'P3M',
                'published_on' => $post['published_on'],
                'image' => '/images/BUKU-PANDUAN.jpg',
                'excerpt' => Str::limit($post['excerpt'], 590),
                'featured' => $index === 0,
                'views' => 0,
                'published' => true,
                'body' => $post['body'],
                'body_blocks' => null,
                'show_in_slider' => true,
                'show_in_missed' => $index < 4,
                'sort_order' => $index,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        foreach ($this->perbarui as $slug => $perubahan) {
            DB::table('news_posts')
                ->where('slug', 'like', $slug . '%')
                ->update($perubahan + ['updated_at' => now()]);
        }
    }

    public function down(): void
    {
        DB::table('news_posts')->whereIn('slug', array_column($this->berita, 'slug'))->delete();
    }
};

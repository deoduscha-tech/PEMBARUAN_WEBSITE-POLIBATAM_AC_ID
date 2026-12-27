<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * API publik — tidak perlu login.
 */
class ApiPublicTest extends TestCase
{
    use RefreshDatabase;

    private function seedMinimal(): void
    {
        DB::table('news_posts')->insert([
            'title' => 'Berita Uji Publik',
            'slug' => 'berita-uji-publik',
            'category' => 'Informasi',
            'author' => 'P3M',
            'published_on' => '2026-06-01',
            'image' => '/images/uji.jpg',
            'excerpt' => 'Ringkasan uji.',
            'featured' => true,
            'views' => 10,
            'published' => true,
            'body' => '<p>Isi berita.</p>',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('site_contents')->insert([
            'key' => 'halaman:profil',
            'value' => json_encode(['heading' => 'PROFIL', 'visitors' => 123, 'intro' => ['Pengantar.']]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_beranda_returns_expected_shape(): void
    {
        $this->seedMinimal();

        $this->getJson('/api/beranda')
            ->assertOk()
            ->assertJsonStructure([
                'featured',
                'homePosts',
                'tickerPosts',
                'latestPosts',
                'popularPosts',
                'trendingPosts',
                'missedCards',
                'settings' => ['ticker_label', 'slider_title', 'missed_title'],
            ]);
    }

    public function test_berita_index_paginates_and_filters(): void
    {
        $this->seedMinimal();

        // Catatan: migrasi penyelarasan berita ikut menambah 3 berita bawaan,
        // jadi jangan mengasumsikan total absolut — cukup pastikan berita uji ada
        // dan filter/paginasi bekerja.
        $all = $this->getJson('/api/berita')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta' => ['total', 'categories']]);

        $this->assertGreaterThanOrEqual(1, $all->json('meta.total'));
        $this->assertContains('Berita Uji Publik', array_column($all->json('data'), 'title'));

        $this->getJson('/api/berita?page=1&per_page=5')
            ->assertOk()
            ->assertJsonPath('meta.page', 1)
            ->assertJsonPath('meta.per_page', 5);

        $this->getJson('/api/berita?category=Informasi&limit=50')
            ->assertOk()
            ->assertJsonPath('data.0.category', 'Informasi');

        $this->getJson('/api/berita?q=tidak-ada-apa-apa')
            ->assertOk()
            ->assertJsonPath('meta.total', 0);
    }

    public function test_berita_detail_returns_404_for_unknown_slug(): void
    {
        $this->seedMinimal();

        $this->getJson('/api/berita/berita-uji-publik')
            ->assertOk()
            ->assertJsonPath('data.title', 'Berita Uji Publik');

        $this->getJson('/api/berita/tidak-ada')->assertNotFound();
    }

    public function test_halaman_returns_content_and_404_for_unknown(): void
    {
        $this->seedMinimal();

        $this->getJson('/api/halaman/profil')
            ->assertOk()
            ->assertJsonPath('data.heading', 'PROFIL');

        $this->getJson('/api/halaman/tidak-ada')->assertNotFound();
    }

    public function test_lang_en_returns_translation_when_available(): void
    {
        DB::table('site_contents')->insert([
            'key' => 'halaman:profil',
            'value' => json_encode(['heading' => 'PROFIL', 'visitors' => 1, 'intro' => ['Pengantar.']]),
            'translations' => json_encode([
                'halaman:profil' => ['heading' => 'PROFILE', 'intro' => ['Introduction.']],
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->getJson('/api/halaman/profil')->assertJsonPath('data.heading', 'PROFIL');
        $this->getJson('/api/halaman/profil?lang=en')->assertJsonPath('data.heading', 'PROFILE');
    }

    public function test_hki_and_publikasi_endpoints_respond(): void
    {
        $this->getJson('/api/hki')->assertOk()->assertJsonStructure(['data']);
        $this->getJson('/api/tupoksi')->assertOk();
        $this->getJson('/api/kontak')->assertOk();
        $this->getJson('/api/statistik')->assertOk();
        $this->getJson('/api/laporan-tahunan')->assertOk()->assertJsonPath('reportYear', '2025');
    }
}

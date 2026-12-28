<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * API admin — butuh token login.
 */
class ApiAdminTest extends TestCase
{
    use RefreshDatabase;

    private function token(): string
    {
        $response = $this->postJson('/api/auth/login', [
            'username' => (string) config('admin.username'),
            'password' => (string) config('admin.password'),
        ])->assertOk();

        return (string) $response->json('token');
    }

    public function test_logout_revokes_the_token(): void
    {
        $token = $this->token();

        // Sebelum logout, token masih berlaku.
        $this->withToken($token)->getJson('/api/admin/ringkasan')->assertOk();

        // Logout mencabut token.
        $this->withToken($token)->deleteJson('/api/auth/login')->assertOk();
        $this->assertDatabaseHas('admin_tokens', ['username' => config('admin.username')]);

        // Sesudah logout, token lama ditolak 401.
        $this->withToken($token)->getJson('/api/admin/ringkasan')->assertStatus(401);
        $this->withToken($token)->getJson('/api/auth/me')->assertStatus(401);
        $this->withToken($token)->postJson('/api/berita', ['title' => 'x'])->assertStatus(401);
    }

    public function test_unknown_token_is_rejected(): void
    {
        $this->withToken('token-palsu.tandatangan-palsu')->getJson('/api/admin/ringkasan')->assertStatus(401);
    }

    public function test_login_rejects_wrong_credentials(): void
    {
        $this->postJson('/api/auth/login', ['username' => 'admin', 'password' => 'salah'])
            ->assertStatus(401);
    }

    public function test_login_returns_token_and_records_login(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'username' => (string) config('admin.username'),
            'password' => (string) config('admin.password'),
        ])->assertOk()->assertJsonStructure(['token', 'name', 'username']);

        $this->assertNotEmpty($response->json('token'));
        $this->assertDatabaseHas('admin_logins', ['username' => config('admin.username')]);
    }

    public function test_admin_endpoints_require_token(): void
    {
        $this->getJson('/api/admin/ringkasan')->assertStatus(401);
        $this->getJson('/api/admin/berita')->assertStatus(401);
        $this->getJson('/api/admin/pengaturan')->assertStatus(401);
        $this->postJson('/api/berita', ['title' => 'x'])->assertStatus(401);
    }

    public function test_admin_dashboard_and_settings_are_accessible_with_token(): void
    {
        $token = $this->token();

        $this->withToken($token)->getJson('/api/admin/ringkasan')
            ->assertOk()
            ->assertJsonStructure(['data' => ['berita', 'per_kategori', 'terpopuler']]);

        $this->withToken($token)->getJson('/api/admin/pengaturan')
            ->assertOk()
            ->assertJsonStructure(['data' => ['ticker_label'], 'labels']);
    }

    public function test_can_create_update_and_delete_berita(): void
    {
        $token = $this->token();

        $created = $this->withToken($token)->postJson('/api/berita', [
            'title' => 'Berita Test CRUD',
            'category' => 'Pengujian',
            'excerpt' => 'Ringkasan.',
            'body' => '<p>Isi.</p>',
            'published' => true,
        ])->assertCreated();

        $id = (int) $created->json('data.id');
        $this->assertGreaterThan(0, $id);

        $this->withToken($token)->putJson("/api/berita/{$id}", [
            'title' => 'Berita Test CRUD (ubah)',
            'category' => 'Pengujian',
            'published' => false,
        ])->assertOk()->assertJsonPath('data.title', 'Berita Test CRUD (ubah)');

        $this->withToken($token)->deleteJson("/api/berita/{$id}")->assertOk();
        $this->assertDatabaseMissing('news_posts', ['id' => $id]);
    }

    public function test_can_save_and_delete_hki_year(): void
    {
        $token = $this->token();

        $this->withToken($token)->postJson('/api/admin/hki/2026', [
            'views' => 5,
            'show_summary' => true,
            'daftar' => [
                ['judul' => 'Karya Uji', 'jenis' => 'Paten', 'pencipta' => 'Tim', 'nomor' => 'P001'],
            ],
        ])->assertOk();

        $this->assertDatabaseHas('hki_years', ['year' => 2026]);

        $this->withToken($token)->getJson('/api/admin/hki/2026')
            ->assertOk()
            ->assertJsonPath('data.daftar.0.judul', 'Karya Uji');

        $this->withToken($token)->deleteJson('/api/admin/hki/2026')->assertOk();
        $this->assertDatabaseMissing('hki_years', ['year' => 2026]);
    }

    public function test_can_save_halaman_with_translation(): void
    {
        DB::table('site_contents')->insert([
            'key' => 'halaman:profil',
            'value' => json_encode(['heading' => 'PROFIL', 'visitors' => 1, 'intro' => ['Awal.']]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $token = $this->token();

        $this->withToken($token)->postJson('/api/admin/profil/profil', [
            'heading' => 'PROFIL BARU',
            'visitors' => 200,
            'intro' => ['Paragraf baru.'],
            'translations' => ['heading' => 'NEW PROFILE', 'intro' => ['New paragraph.']],
        ])->assertOk();

        $this->getJson('/api/halaman/profil')
            ->assertOk()
            ->assertJsonPath('data.heading', 'PROFIL BARU');

        $this->getJson('/api/halaman/profil?lang=en')
            ->assertOk()
            ->assertJsonPath('data.heading', 'NEW PROFILE');
    }

    public function test_laporan_downloads_xlsx_and_pdf(): void
    {
        $token = $this->token();

        $xlsx = $this->withToken($token)->get('/api/admin/laporan/statistik?format=xlsx');
        $xlsx->assertOk();
        $this->assertStringContainsString('spreadsheetml', (string) $xlsx->headers->get('Content-Type'));

        $pdf = $this->withToken($token)->get('/api/admin/laporan/statistik?format=pdf');
        $pdf->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdf->headers->get('Content-Type'));
    }

    public function test_ganti_sandi_rejects_wrong_current_password(): void
    {
        $token = $this->token();

        $this->withToken($token)->postJson('/api/admin/ganti-sandi', [
            'sandi_lama' => 'tidak-benar',
            'sandi_baru' => 'sandiBaru123',
            'konfirmasi' => 'sandiBaru123',
        ])->assertStatus(422);
    }
}

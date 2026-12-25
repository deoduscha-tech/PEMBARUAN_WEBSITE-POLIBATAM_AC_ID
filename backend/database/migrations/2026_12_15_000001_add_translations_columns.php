<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kolom terjemahan Inggris untuk seluruh konten yang tampil di situs.
 *
 * Bentuknya JSON dengan struktur yang sama seperti data Indonesianya
 * (judul, ringkasan, isi untuk berita; judul, paragraf, daftar untuk halaman;
 * label tampilan untuk pengaturan). Kolom asli (Indonesia) tidak diubah,
 * sehingga terjemahan bisa ditambah/dikosongkan kapan saja tanpa kehilangan
 * konten utama.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('news_posts', 'translations')) {
            Schema::table('news_posts', function (Blueprint $table) {
                $table->json('translations')->nullable()->after('body_blocks');
            });
        }

        if (! Schema::hasColumn('site_contents', 'translations')) {
            Schema::table('site_contents', function (Blueprint $table) {
                $table->json('translations')->nullable()->after('value');
            });
        }

        if (! Schema::hasColumn('settings', 'translations')) {
            Schema::table('settings', function (Blueprint $table) {
                $table->json('translations')->nullable()->after('value');
            });
        }
    }

    public function down(): void
    {
        foreach (['news_posts', 'site_contents', 'settings'] as $tabel) {
            if (Schema::hasColumn($tabel, 'translations')) {
                Schema::table($tabel, function (Blueprint $table) {
                    $table->dropColumn('translations');
                });
            }
        }
    }
};

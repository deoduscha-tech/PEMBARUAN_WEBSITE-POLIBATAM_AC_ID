<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Dua hal yang dibutuhkan panel admin:
 *
 * 1. admin_logins — catatan setiap kali admin masuk, dipakai untuk menampilkan
 *    "terakhir masuk" di halaman profil admin.
 * 2. settings.admin_display_name sudah memakai tabel settings yang ada, jadi
 *    tidak perlu kolom baru.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('admin_logins')) {
            return;
        }

        Schema::create('admin_logins', function (Blueprint $table) {
            $table->id();
            $table->string('username');
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_logins');
    }
};

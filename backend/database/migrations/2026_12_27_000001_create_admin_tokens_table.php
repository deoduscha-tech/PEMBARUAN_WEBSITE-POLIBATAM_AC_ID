<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Daftar token admin yang berlaku, supaya logout benar-benar mencabut token.
 *
 * Tanpa tabel ini token bersifat stateless: setelah logout, token lama masih
 * bisa dipakai untuk memanggil API admin (401 tidak terjadi).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('admin_tokens')) {
            return;
        }

        Schema::create('admin_tokens', function (Blueprint $table) {
            // sha256 dari string token — bukan token aslinya.
            $table->string('jti', 64)->primary();
            $table->string('username', 60)->index();
            $table->timestamp('issued_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamp('revoked_at')->nullable()->index();
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_tokens');
    }
};

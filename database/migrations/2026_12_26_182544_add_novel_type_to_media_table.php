<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Ubah ENUM untuk menyertakan 'novel' (sesuaikan jika pakai PostgreSQL/SQLite)
        DB::statement("ALTER TABLE media MODIFY COLUMN type ENUM('movie', 'series', 'novel') NOT NULL");

        // Opsional: tambahkan kolom khusus novel jika frontend Anda memilikinya
        Schema::table('media', function (Blueprint $table) {
            $table->integer('chapters')->nullable()->after('episodes');
        });
    }

    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropColumn('chapters');
        });

        DB::statement("ALTER TABLE media MODIFY COLUMN type ENUM('movie', 'series') NOT NULL");
    }
};

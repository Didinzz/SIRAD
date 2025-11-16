<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('rapats', function (Blueprint $table) {
            $table->string('nomor_surat_anggota')->nullable()->after('notulis_id');
            $table->text('catatan_anggota')->nullable()->after('nomor_surat_anggota');
            $table->string('nomor_surat_mitra')->nullable()->after('catatan_anggota');
            $table->text('catatan_mitra')->nullable()->after('nomor_surat_mitra');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rapats', function (Blueprint $table) {
            $table->dropColumn([
                'nomor_surat_anggota',
                'catatan_anggota',
                'nomor_surat_mitra',
                'catatan_mitra'
            ]);
        });
    }
};

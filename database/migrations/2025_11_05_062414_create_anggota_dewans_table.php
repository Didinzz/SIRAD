<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('anggota_dewans', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('email')->unique();
            $table->string('kontak')->unique();
            $table->foreignId('alat_kelengkapan_dewan_id')->constrained('alat_kelengkapan_dewans')->cascadeOnDelete();

            $table->enum('posisi', ['Ketua', 'Wakil Ketua', 'Anggota'])->default('Anggota');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('anggota_dewans');
    }
};

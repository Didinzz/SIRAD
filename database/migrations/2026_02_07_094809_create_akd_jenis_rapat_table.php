<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('akd_jenis_rapat', function (Blueprint $table) {
            $table->id();
            $table->foreignId('jenis_rapat_id')->constrained('jenis_rapats')->onDelete('cascade');
            $table->foreignId('alat_kelengkapan_dewan_id')->constrained('alat_kelengkapan_dewans')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('akd_jenis_rapat');
    }
};

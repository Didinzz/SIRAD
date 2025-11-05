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
        Schema::create('partisipan_rapats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rapat_id')->constrained('rapats')->cascadeOnDelete();
            $table->morphs('partisipan'); // Membuat 'partisipan_id' dan 'partisipan_type'
            $table->timestamps();
            $table->unique(['rapat_id', 'partisipan_id', 'partisipan_type'], 'rapat_partisipan_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('partisipan_rapats');
    }
};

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
        Schema::create('rapats', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->foreignId('jenis_rapat_id')
                ->constrained('jenis_rapats')
                ->onDelete('cascade');
            $table->enum('status', ['draft', 'terjadwal', 'selesai', 'dibatalkan'])->default('draft');
            $table->enum('confidentiality', ['terbuka', 'terbatas', 'rahasia'])->default('terbuka');
            $table->dateTime('start_at');
            $table->dateTime('end_at')->nullable();
            $table->string('location', 255);
            $table->foreignId('notulis_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('signer_type')->default('ketua');
            $table->timestamps();
            $table->index(['start_at', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rapats');
    }
};

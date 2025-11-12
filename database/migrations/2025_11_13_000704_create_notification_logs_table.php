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
        Schema::create('notification_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rapat_id')->constrained()->onDelete('cascade');
            $table->string('type'); // 'email', 'whatsapp', 'both'
            $table->json('recipients'); // {anggota_dewan: [id1, id2], mitra: [id1, id2], notulis: [id]}
            $table->integer('total_recipients');
            $table->integer('success_count')->default(0);
            $table->integer('failed_count')->default(0);
            $table->text('notes')->nullable(); // Catatan tambahan
            $table->timestamp('sent_at');
            $table->foreignId('sent_by')->constrained('users');
            $table->timestamps();

            $table->index(['rapat_id', 'sent_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
    }
};

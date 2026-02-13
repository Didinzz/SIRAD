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
            // Kita hanya butuh ini. 
            // String acak unik sebagai kunci rahasia untuk Link QR Code.
            // Contoh isi: 'a7x9-b2m1-p0k3-randomstring'
            $table->string('qr_code_hash', 64)
                ->nullable()     // Boleh kosong dulu saat draft
                ->unique()       // Harus unik, tidak boleh ada 2 rapat punya kode sama
                ->after('signer_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rapats', function (Blueprint $table) {
            $table->dropColumn('qr_code_hash');
        });
    }
};

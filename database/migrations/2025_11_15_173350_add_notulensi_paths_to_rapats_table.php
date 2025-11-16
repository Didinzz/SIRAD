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
            // Path untuk file-file notulensi
            $table->string('path_notulensi')->nullable()->after('notulis_id');
            $table->string('path_daftar_hadir')->nullable()->after('path_notulensi');
            $table->string('path_laporan')->nullable()->after('path_daftar_hadir');
            $table->string('path_foto')->nullable()->after('path_laporan');
            $table->string('path_lampiran_lain')->nullable()->after('path_foto');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rapats', function (Blueprint $table) {
            $table->dropColumn([
                'path_notulensi',
                'path_daftar_hadir',
                'path_laporan',
                'path_foto',
                'path_lampiran_lain'
            ]);
        });
    }
};

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Nonaktifkan foreign key (penting untuk truncate)
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // Kosongkan tabel (sesuai urutan ketergantungan terbalik)
        DB::table('partisipan_rapats')->truncate();
        DB::table('rapats')->truncate();
        DB::table('pesertas')->truncate();
        DB::table('users')->truncate();
        DB::table('unit_kerjas')->truncate();

        // Aktifkan kembali foreign key
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // Jalankan Seeder sesuai urutan
        $this->call([
            UnitKerjaSeeder::class, // HARUS PERTAMA
            UserSeeder::class,      // Membutuhkan UnitKerja (Sekretariat)
            PesertaSeeder::class,   // Membutuhkan UnitKerja
            RapatSeeder::class, // Membutuhkan User (Notulis) & Peserta/UnitKerja
        ]);
    }
}

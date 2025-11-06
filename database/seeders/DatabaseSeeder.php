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
        DB::table('anggota_dewans')->truncate();
        DB::table('users')->truncate();
        DB::table('alat_kelengkapan_dewans')->truncate();
        DB::table('mitra_eksternals')->truncate();


        // Aktifkan kembali foreign key
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // Jalankan Seeder sesuai urutan
        $this->call([
            AKDSeeder::class,
            UserSeeder::class,      // Membutuhkan UnitKerja (Sekretariat)
            AnggotaDewanSeeder::class,
            MitraEksternalSeeder::class,
            RapatSeeder::class, // Membutuhkan User (Notulis) & Peserta/UnitKerja
        ]);
    }
}

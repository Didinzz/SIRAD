<?php

namespace Database\Seeders;

use App\Models\AlatKelengkapanDewan;
use App\Models\UnitKerja;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin E-Sirad',
            'email' => 'admin@gmail.com',
            'nip' => '123456789012345678',
            'role' => 'admin',
            'alat_kelengkapan_dewan_id' => null, // Admin tidak punya unit kerja
            'password' => Hash::make('password'),
        ]);

        // 2. Buat 3 Notulis
        $sekretariat = AlatKelengkapanDewan::where('nama', 'Sekretariat DPRD')->first();
        User::factory(10)->create([
            'role' => 'notulis',
            'alat_kelengkapan_dewan_id' => $sekretariat->id ?? null, // Ikat notulis ke Sekretariat
        ]);
    }
}

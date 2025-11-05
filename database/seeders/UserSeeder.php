<?php

namespace Database\Seeders;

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
            'unit_kerja_id' => null, // Admin tidak punya unit kerja
            'password' => Hash::make('password'),
        ]);

        // 2. Buat 3 Notulis
        $sekretariat = UnitKerja::where('nama', 'Sekretariat DPRD')->first();
        User::factory(10)->create([
            'role' => 'notulis',
            'unit_kerja_id' => $sekretariat->id ?? null, // Ikat notulis ke Sekretariat
        ]);
    }
}

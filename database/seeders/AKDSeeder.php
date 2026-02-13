<?php

namespace Database\Seeders;

use App\Models\AlatKelengkapanDewan;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AKDSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $data = [
            'Pimpinan',
            'Bapemperda',
            'Banggar',
            'Banmus',
            'Komisi 1',
            'Komisi 2',
            'Komisi 3',
            'Badan Kehormatan',
        ];
        foreach ($data as $d) {
            AlatKelengkapanDewan::factory()->create(['nama' => $d]);
        }
    }
}

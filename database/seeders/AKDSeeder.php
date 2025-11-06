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
            'Sekretariat DPRD',
            'Komisi A',
            'Komisi B',
            'Komisi C',
            'Badan Anggaran',
            'Badan Musyawarah',
            'Badan Kehormatan',
            'Fraksi PDI Perjuangan',
            'Fraksi Golkar',
            'Fraksi Nasdem',
            'Fraksi PKS',
            'Fraksi Gerindra',
        ];
        foreach ($data as $d) {
            AlatKelengkapanDewan::factory()->create(['nama' => $d]);
        }
    }
}

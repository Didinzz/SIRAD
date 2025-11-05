<?php

namespace Database\Seeders;

use App\Models\UnitKerja;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UnitKerjaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $units = [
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

        foreach ($units as $unit) {
            UnitKerja::factory()->create(['nama' => $unit]);
        }
    }
}

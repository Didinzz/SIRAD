<?php

namespace Database\Seeders;

use App\Models\JenisRapat;
use App\Models\AlatKelengkapanDewan;
use Illuminate\Database\Seeder;

class JenisRapatSeeder extends Seeder
{
    public function run(): void
    {
        $akdNames = [
            'Pimpinan',
            'Bapemperda',
            'Banggar',
            'Banmus',
            'Komisi 1',
            'Komisi 2',
            'Komisi 3',
            'Badan Kehormatan',
        ];

        $akdMap = [];
        foreach ($akdNames as $name) {
            $akd = AlatKelengkapanDewan::firstOrCreate(['nama' => $name]);
            $akdMap[$name] = $akd->id;
        }

        $mapping = [
            'Rapat Paripurna DPRD' => ['Banmus', 'Pimpinan'], // Biasanya Banmus yg menjadwalkan, dipimpin Pimpinan
            'Rapat Banmus' => ['Banmus'],
            'Rapat Banggar' => ['Banggar'],
            'Rapat Bapemperda' => ['Bapemperda'],
            'Rapat Komisi 1' => ['Komisi 1'],
            'Rapat Komisi 2' => ['Komisi 2'],
            'Rapat Komisi 3' => ['Komisi 3'],
            'Rapat Gabungan Komisi' => ['Komisi 1', 'Komisi 2', 'Komisi 3'], // Gabungan semua komisi
            'Rapat Pansus dan Panjak' => ['Bapemperda'], // Seringkali dibentuk dr Bapemperda atau gabungan (bisa disesuaikan)
            'Rapat Badan Kehormatan' => ['Badan Kehormatan'],
            'Rapat Pimpinan' => ['Pimpinan'],
        ];

        foreach ($mapping as $jenisName => $targetAkds) {
            $jenisRapat = JenisRapat::firstOrCreate(['nama' => $jenisName]);

            $idsToSync = [];
            foreach ($targetAkds as $akdName) {
                if (isset($akdMap[$akdName])) {
                    $idsToSync[] = $akdMap[$akdName];
                }
            }

            if (!empty($idsToSync)) {
                $jenisRapat->akds()->sync($idsToSync);
            }
        }
    }
}
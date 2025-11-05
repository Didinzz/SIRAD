<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\UnitKerja>
 */
class UnitKerjaFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $unitKerjaNames = [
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
            'Fraksi Hanura',
            'Fraksi Demokrat'
        ];

        return [
            'nama' => fake()->unique()->randomElement($unitKerjaNames),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}

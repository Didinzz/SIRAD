<?php

namespace Database\Factories;

use App\Models\AlatKelengkapanDewan;
use App\Models\AnggotaDewan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\AnggotaDewan>
 */
class AnggotaDewanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    protected $model = AnggotaDewan::class;
    public function definition(): array
    {
        return [
            'nama' => fake('id_ID')->name(),
            'email' => fake('id_ID')->unique()->safeEmail(),
            'kontak' => fake('id_ID')->unique()->numerify('08##########'),

            // Mengambil ID AKD acak (yang BUKAN Sekretariat)
            'alat_kelengkapan_dewan_id' => AlatKelengkapanDewan::where('nama', '!=', 'Sekretariat DPRD')
                ->inRandomOrder()->first()->id ??
                AlatKelengkapanDewan::factory(), // Buat baru jika belum ada

            'posisi' => fake()->randomElement(['Ketua', 'Wakil Ketua', 'Anggota', 'Anggota', 'Anggota']),
        ];
    }
}

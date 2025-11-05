<?php

namespace Database\Factories;

use App\Models\UnitKerja;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Peserta>
 */
class PesertaFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nama' => fake()->name(),
            'nip' => fake()->unique()->numerify('198#########'), // NIP 18 digit (contoh)
            'email' => fake()->unique()->safeEmail(),
            'kontak' => fake()->unique()->numerify('08##########'),

            // Mengambil ID Unit Kerja secara acak dari yang sudah ada
            'unit_kerja_id' => UnitKerja::inRandomOrder()->first()->id ?? null,

            // Memberi bobot lebih banyak pada 'Anggota'
            'posisi' => fake()->randomElement(['Ketua', 'Wakil Ketua', 'Anggota', 'Anggota', 'Anggota']),

            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}

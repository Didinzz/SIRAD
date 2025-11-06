<?php

namespace Database\Factories;

use App\Models\AlatKelengkapanDewan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\AlatKelengkapanDewan>
 */
class AlatKelengkapanDewanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    protected $model = AlatKelengkapanDewan::class;
    public function definition(): array
    {
        // Nama-nama ini akan dibuat oleh Seeder, factory ini hanya untuk cadangan
        return ['nama' => fake('id_ID')->words(2, true)];
    }
}

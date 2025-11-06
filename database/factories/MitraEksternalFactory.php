<?php

namespace Database\Factories;

use App\Models\AlatKelengkapanDewan;
use App\Models\MitraEksternal;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MitraEksternal>
 */
class MitraEksternalFactory extends Factory
{
    protected $model = MitraEksternal::class;
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $mitra = ['Dinas Pendidikan', 'Dinas PU', 'Dinas Kesehatan', 'Dinas Sosial', 'PDAM', 'Dinas Inspektorat', 'RSUD Alie Saboe', 'RSUD Otanaha', 'Persatuan Guru'];
        return [
            'nama_mitra' => fake('id_ID')->randomElement($mitra) . ' Kota Gorontalo',
            'kontak' => fake()->unique()->numerify('08##########'),

            // Mengambil ID AKD acak (yang BUKAN Sekretariat/Pimpinan)
            'alat_kelengkapan_dewan_id' => AlatKelengkapanDewan::whereNotIn('nama', ['Sekretariat DPRD', 'Pimpinan DPRD'])
                ->inRandomOrder()->first()->id ??
                AlatKelengkapanDewan::factory(), // Buat baru jika belum ada
        ];
    }
}

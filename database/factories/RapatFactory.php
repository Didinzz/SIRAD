<?php

namespace Database\Factories;

use App\Models\Peserta;
use App\Models\Rapat;
use App\Models\UnitKerja;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Rapat>
 */
class RapatFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $titles = [
            'Rapat Paripurna Pembukaan Masa Sidang',
            'Rapat Dengar Pendapat (RDP) dengan Dinas PU',
            'Rapat Internal Komisi A',
            'Rapat Badan Anggaran (Banggar) Pembahasan KUA-PPAS',
            'Rapat Pleno Penetapan Raperda',
            'Rapat Koordinasi Pimpinan DPRD',
            'Hearing/Audiensi dengan Aliansi Mahasiswa',
            'Rapat Badan Musyawarah (Bamus)'
        ];

        $start = fake()->dateTimeBetween('-6 months', '+2 months');
        $end = (clone $start)->modify('+' . fake()->numberBetween(1, 3) . ' hours');

        return [
            'title' => fake()->randomElement($titles),
            'description' => fake()->paragraph(2),
            'jenis' => fake()->randomElement(['Paripurna', 'Komisi', 'AKD', 'Hearing', 'Lainnya']),
            'status' => fake()->randomElement(['draft', 'terjadwal', 'selesai', 'dibatalkan']),
            'confidentiality' => fake()->randomElement(['terbuka', 'terbatas', 'rahasia']),
            'start_at' => $start,
            'end_at' => $end,
            'location' => fake()->randomElement(['Ruang Sidang Utama', 'Ruang Rapat Komisi A', 'Ruang Rapat Bamus', 'Aula DPRD']),

            // Mengambil Notulis (dari tabel User) secara acak
            'notulis_id' => User::where('role', 'notulis')->inRandomOrder()->first()->id ?? null,
        ];
    }


    public function configure()
    {
        return $this->afterCreating(function (Rapat $rapat) {

            // 1. Ambil 1 atau 2 Unit Kerja acak untuk diundang sebagai GRUP
            $unitIds = UnitKerja::inRandomOrder()
                ->limit(fake()->numberBetween(1, 2))
                ->pluck('id');
            $rapat->unitKerjaDiundang()->sync($unitIds);

            // 2. Ambil 5 sampai 15 Peserta acak untuk diundang PERORANGAN
            $pesertaIds = Peserta::inRandomOrder()
                ->limit(fake()->numberBetween(5, 15))
                ->pluck('id');
            $rapat->pesertaDiundang()->sync($pesertaIds);
        });
    }
}

<?php

namespace Database\Seeders;

use App\Models\AnggotaDewan;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AnggotaDewanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        AnggotaDewan::factory()->count(10)->create();
    }
}

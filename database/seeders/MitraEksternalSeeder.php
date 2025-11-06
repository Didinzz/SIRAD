<?php

namespace Database\Seeders;

use App\Models\MitraEksternal;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MitraEksternalSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        MitraEksternal::factory(10)->create();
    }
}

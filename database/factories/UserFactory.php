<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $roles = ['admin', 'notulis'];

        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'nip' => fake()->unique()->numerify('199#########'), // NIP 18 digit (contoh)
            'phone' => fake()->unique()->numerify('08##########'), // No. HP Indonesia
            'email_verified_at' => now(),
            'role' => fake()->randomElement($roles),
            'alat_kelengkapan_dewan_id' => null, // Akan diisi oleh Seeder jika rolenya 'notulis'
            'password' => static::$password ??= Hash::make('password'),
            'is_active' => true,
            'last_login_at' => fake()->optional(0.8)->dateTimeThisYear(),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}

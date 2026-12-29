<?php

namespace Database\Factories;

use App\Models\CreatorProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CreatorProfile>
 */
class CreatorProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'headline' => fake()->sentence(4),
            'bio' => fake()->paragraph(),
            'avatar_path' => 'avatars/'.fake()->uuid().'.webp',
            'links' => [
                'instagram' => 'https://instagram.com/'.fake()->userName(),
            ],
        ];
    }
}

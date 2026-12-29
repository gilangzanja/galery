<?php

namespace Database\Factories;

use App\Models\Poster;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Poster>
 */
class PosterFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(3);

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'description' => fake()->paragraph(),
            'display_path' => 'posters/display/'.fake()->uuid().'.webp',
            'master_path' => 'posters/master/'.fake()->uuid().'.jpg',
            'master_original_name' => fake()->word().'.jpg',
            'master_mime' => 'image/jpeg',
            'master_size' => fake()->numberBetween(1000, 5000000),
            'width' => 1080,
            'height' => 1350,
            'is_public' => false,
            'made_at' => fake()->optional()->date(),
            'published_at' => null,
        ];
    }
}

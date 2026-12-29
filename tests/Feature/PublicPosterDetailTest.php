<?php

use App\Models\Category;
use App\Models\Poster;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('renders an accessible public poster detail page', function () {
    $category = Category::factory()->create(['name' => 'Editorial']);
    $poster = Poster::factory()->for($category)->create([
        'title' => 'Afterglow',
        'slug' => 'afterglow',
        'description' => 'A quiet visual study.',
        'is_public' => true,
        'published_at' => now(),
    ]);

    $this->get(route('posters.show', $poster->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('gallery/show')
            ->has('poster')
            ->where('poster.slug', 'afterglow')
            ->where('poster.title', 'Afterglow')
            ->missing('poster.master_path')
            ->missing('poster.master_original_name'));
});

it('returns not found for private and unknown poster slugs', function () {
    $privatePoster = Poster::factory()->create([
        'slug' => 'private-study',
        'is_public' => false,
    ]);

    $this->get(route('posters.show', $privatePoster->slug))->assertNotFound();
    $this->get('/karya/unknown-study')->assertNotFound();
});

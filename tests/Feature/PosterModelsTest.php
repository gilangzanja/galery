<?php

use App\Models\Category;
use App\Models\Poster;
use App\Models\Tag;
use App\Models\Tool;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('casts poster metadata and exposes its taxonomy relationships', function () {
    $category = Category::factory()->create();
    $tag = Tag::factory()->create();
    $tool = Tool::factory()->create();

    $poster = Poster::factory()
        ->for($category)
        ->hasAttached($tag)
        ->hasAttached($tool)
        ->create([
            'is_public' => true,
            'published_at' => now(),
        ]);

    expect($poster->is_public)->toBeTrue()
        ->and($poster->published_at)->toBeInstanceOf(DateTimeInterface::class)
        ->and($poster->category->is($category))->toBeTrue()
        ->and($poster->tags)->toHaveCount(1)
        ->and($poster->tools)->toHaveCount(1);
});

it('filters public posters by search, category, and tags', function () {
    $category = Category::factory()->create(['slug' => 'editorial']);
    $tag = Tag::factory()->create(['slug' => 'film']);

    $matchingPoster = Poster::factory()
        ->for($category)
        ->hasAttached($tag)
        ->create([
            'title' => 'Editorial Film Study',
            'description' => 'A public archive study',
            'is_public' => true,
            'published_at' => now(),
        ]);

    Poster::factory()->for($category)->create([
        'title' => 'Private Film Study',
        'is_public' => false,
    ]);

    expect(Poster::query()
        ->public()
        ->search('archive')
        ->inCategory('editorial')
        ->withTags(['film'])
        ->sole()
        ->is($matchingPoster))->toBeTrue();
});

<?php

use App\Models\Category;
use App\Models\Poster;
use App\Models\Tag;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('renders only public posters in the gallery', function () {
    $category = Category::factory()->create(['name' => 'Editorial', 'slug' => 'editorial']);
    $publicPoster = Poster::factory()->for($category)->create([
        'title' => 'Afterglow',
        'slug' => 'afterglow',
        'display_path' => 'posters/display/afterglow.webp',
        'width' => 3,
        'height' => 4,
        'is_public' => true,
        'published_at' => now(),
    ]);
    $privateCategory = Category::factory()->create(['name' => 'Drafts', 'slug' => 'drafts']);
    $privateTag = Tag::factory()->create(['name' => 'Unreleased', 'slug' => 'unreleased']);
    Poster::factory()->for($privateCategory)->hasAttached($privateTag)->create([
        'title' => 'Private Study',
        'slug' => 'private-study',
        'is_public' => false,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('welcome')
            ->has('posters.data', 1)
            ->where('posters.data.0.id', $publicPoster->id)
            ->where('posters.data.0.slug', 'afterglow')
            ->where('posters.data.0.category.name', 'Editorial')
            ->missing('posters.data.0.master_path')
            ->has('categories', 1)
            ->where('categories.0.slug', 'editorial')
            ->has('tags', 0));
});

it('filters the public gallery by search category and tags', function () {
    $category = Category::factory()->create(['name' => 'Editorial', 'slug' => 'editorial']);
    $matchingTag = Tag::factory()->create(['name' => 'Film', 'slug' => 'film']);

    $matchingPoster = Poster::factory()
        ->for($category)
        ->hasAttached($matchingTag)
        ->create([
            'title' => 'Afterglow',
            'is_public' => true,
            'published_at' => now(),
        ]);

    Poster::factory()->for($category)->create([
        'title' => 'Private Match',
        'is_public' => false,
        'published_at' => now(),
    ]);

    $this->get(route('home', [
        'q' => 'After',
        'category' => 'editorial',
        'tags' => ['film'],
    ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('welcome')
            ->has('posters.data', 1)
            ->where('posters.data.0.id', $matchingPoster->id)
            ->where('filters.q', 'After')
            ->where('filters.category', 'editorial')
            ->where('filters.tags.0', 'film'));
});

it('paginates public gallery results and preserves the active search filter', function () {
    $category = Category::factory()->create(['name' => 'Editorial', 'slug' => 'editorial']);

    foreach (range(1, 13) as $number) {
        Poster::factory()->for($category)->create([
            'title' => "Poster {$number}",
            'slug' => "poster-{$number}",
            'is_public' => true,
            'published_at' => now()->addSeconds($number),
        ]);
    }

    Poster::factory()->for($category)->create([
        'title' => 'Poster Private',
        'slug' => 'poster-private',
        'is_public' => false,
        'published_at' => now(),
    ]);

    $this->get(route('home', ['q' => 'Poster']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('welcome')
            ->has('posters.data', 12)
            ->where('posters.total', 13)
            ->where('posters.current_page', 1)
            ->where('posters.next_page_url', route('home', ['q' => 'Poster', 'page' => 2])));

    $this->get(route('home', ['q' => 'Poster', 'page' => 2]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('posters.data', 1)
            ->where('posters.data.0.slug', 'poster-13')
            ->where('posters.data.0.number', 13)
            ->where('posters.total', 13));
});

it('renumbers public posters consecutively when one is deleted', function () {
    $category = Category::factory()->create();

    $firstPoster = Poster::factory()->for($category)->create([
        'is_public' => true,
        'published_at' => now()->subDays(3),
    ]);
    $deletedPoster = Poster::factory()->for($category)->create([
        'is_public' => true,
        'published_at' => now()->subDays(2),
    ]);
    $lastPoster = Poster::factory()->for($category)->create([
        'is_public' => true,
        'published_at' => now()->subDay(),
    ]);

    $deletedPoster->delete();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('posters.data', 2)
            ->where('posters.data.0.id', $firstPoster->id)
            ->where('posters.data.0.number', 1)
            ->where('posters.data.1.id', $lastPoster->id)
            ->where('posters.data.1.number', 2));
});

it('starts public poster numbering at one after the collection is emptied', function () {
    Poster::factory()->create([
        'is_public' => true,
        'published_at' => now(),
    ])->delete();

    $newPoster = Poster::factory()->create([
        'is_public' => true,
        'published_at' => now(),
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('posters.data', 1)
            ->where('posters.data.0.id', $newPoster->id)
            ->where('posters.data.0.number', 1));
});

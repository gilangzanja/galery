<?php

use App\Models\CreatorProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('returns not found when no creator profile has been configured', function () {
    $this->get('/about')->assertNotFound();
});

it('renders the creator profile with only safe social links', function () {
    CreatorProfile::factory()->create([
        'name' => 'Ari Studio',
        'headline' => 'Poster designer',
        'bio' => 'A collection of visual work.',
        'links' => [
            'instagram' => 'https://instagram.com/ari',
            'unsafe' => 'javascript:alert(1)',
        ],
    ]);

    $this->get('/about')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('creator/show')
            ->where('profile.name', 'Ari Studio')
            ->has('profile.links', 1)
            ->where('profile.links.0.url', 'https://instagram.com/ari')
            ->where('profile.links.0.label', 'Instagram'));
});

it('requires authentication to manage the creator profile', function () {
    $this->get('/dashboard/creator-profile')
        ->assertRedirect(route('login'));
});

it('saves creator details and social links for the authenticated admin', function () {
    $this->actingAs(User::factory()->create())
        ->patch('/dashboard/creator-profile', [
            'name' => 'Ari Studio',
            'headline' => 'Poster designer',
            'bio' => 'A collection of visual work.',
            'links' => [
                'instagram' => 'https://instagram.com/ari',
                'behance' => 'https://behance.net/ari',
                'website' => '',
            ],
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('creator_profiles', [
        'name' => 'Ari Studio',
        'headline' => 'Poster designer',
    ]);

    expect(CreatorProfile::query()->firstOrFail()->links)->toBe([
        'instagram' => 'https://instagram.com/ari',
        'behance' => 'https://behance.net/ari',
    ]);
});

it('rejects unsafe social link schemes', function () {
    $this->actingAs(User::factory()->create())
        ->patch('/dashboard/creator-profile', [
            'name' => 'Ari Studio',
            'links' => [
                'instagram' => 'javascript:alert(1)',
            ],
        ])
        ->assertSessionHasErrors('links.instagram');
});

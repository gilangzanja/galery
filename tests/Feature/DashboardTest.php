<?php

use App\Models\Category;
use App\Models\Poster;
use App\Models\Tag;
use App\Models\Tool;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('dashboard lists public and private posters with archive statistics', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();

    Poster::factory()->for($category)->create([
        'title' => 'Public Work',
        'is_public' => true,
        'published_at' => now(),
    ]);
    Poster::factory()->for($category)->create([
        'title' => 'Private Work',
        'is_public' => false,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('stats.total', 2)
            ->where('stats.public', 1)
            ->where('stats.private', 1)
            ->has('posters.data', 2));
});

test('dashboard filters posters by search and visibility', function () {
    $user = User::factory()->create();

    Poster::factory()->create([
        'title' => 'Editorial Spring',
        'is_public' => true,
        'published_at' => now(),
    ]);
    Poster::factory()->create([
        'title' => 'Hidden Draft',
        'is_public' => false,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard', [
            'q' => 'Editorial',
            'status' => 'public',
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('posters.data', 1)
            ->where('posters.data.0.title', 'Editorial Spring'));
});

test('authenticated admin can create a poster', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();

    Storage::fake('public');
    Storage::fake('local');

    $this->actingAs($user)
        ->post(route('dashboard.posters.store'), [
            'title' => 'Summer Assembly',
            'category_id' => $category->id,
            'description' => 'A poster made for summer.',
            'is_public' => true,
            'made_at' => '2026-06-12',
            'image' => UploadedFile::fake()->image('summer.jpg', 1200, 1800),
        ])
        ->assertRedirect()
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Poster created successfully.',
        ]);

    $this->assertDatabaseHas('posters', [
        'title' => 'Summer Assembly',
        'category_id' => $category->id,
        'is_public' => true,
    ]);
});

test('new public uploads appear after posters that were published earlier', function () {
    $user = User::factory()->create();

    Storage::fake('public');
    Storage::fake('local');
    $this->actingAs($user);

    $this->travelTo('2026-01-01 10:00:00');
    $this->post(route('dashboard.posters.store'), [
        'title' => 'First Poster',
        'is_public' => true,
        'image' => UploadedFile::fake()->image('first.jpg', 1200, 1800),
    ])->assertRedirect();

    $this->travelTo('2026-01-01 10:01:00');
    $this->post(route('dashboard.posters.store'), [
        'title' => 'Second Poster',
        'is_public' => true,
        'image' => UploadedFile::fake()->image('second.jpg', 1200, 1800),
    ])->assertRedirect();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('posters.data.0.title', 'First Poster')
            ->where('posters.data.0.number', 1)
            ->where('posters.data.1.title', 'Second Poster')
            ->where('posters.data.1.number', 2));
});

test('authenticated admin can assign tags and tools to a poster', function () {
    $user = User::factory()->create();
    $tag = Tag::factory()->create(['name' => 'Editorial', 'slug' => 'editorial']);
    $tool = Tool::factory()->create(['name' => 'Photoshop', 'slug' => 'photoshop']);

    Storage::fake('public');
    Storage::fake('local');

    $this->actingAs($user)
        ->post(route('dashboard.posters.store'), [
            'title' => 'Summer Assembly',
            'slug' => 'summer-assembly',
            'tag_ids' => [$tag->id],
            'tool_ids' => [$tool->id],
            'is_public' => true,
            'image' => UploadedFile::fake()->image('summer.jpg', 1200, 1800),
        ])
        ->assertRedirect();

    $poster = Poster::query()->where('slug', 'summer-assembly')->sole();

    $this->assertDatabaseHas('poster_tag', [
        'poster_id' => $poster->id,
        'tag_id' => $tag->id,
    ]);
    $this->assertDatabaseHas('poster_tool', [
        'poster_id' => $poster->id,
        'tool_id' => $tool->id,
    ]);

    $this->get(route('posters.show', $poster->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('poster.tags.0.name', 'Editorial')
            ->where('poster.tools.0.name', 'Photoshop'));
});

test('authenticated admin can replace and clear a posters tags and tools', function () {
    $user = User::factory()->create();
    $oldTag = Tag::factory()->create();
    $newTag = Tag::factory()->create();
    $oldTool = Tool::factory()->create();
    $newTool = Tool::factory()->create();
    $poster = Poster::factory()
        ->hasAttached($oldTag)
        ->hasAttached($oldTool)
        ->create();

    $this->actingAs($user)
        ->patch(route('dashboard.posters.update', $poster), [
            'title' => $poster->title,
            'slug' => $poster->slug,
            'tag_ids' => [$newTag->id],
            'tool_ids' => [$newTool->id],
        ])
        ->assertRedirect()
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Poster updated successfully.',
        ]);

    expect($poster->fresh()->tags->modelKeys())->toBe([$newTag->id])
        ->and($poster->fresh()->tools->modelKeys())->toBe([$newTool->id]);

    $this->patch(route('dashboard.posters.update', $poster), [
        'title' => $poster->title,
        'slug' => $poster->slug,
    ])->assertRedirect();

    expect($poster->fresh()->tags)->toHaveCount(0)
        ->and($poster->fresh()->tools)->toHaveCount(0);
});

test('poster forms provide available taxonomy and the selected items', function () {
    $user = User::factory()->create();
    $tag = Tag::factory()->create();
    $tool = Tool::factory()->create();
    $poster = Poster::factory()
        ->hasAttached($tag)
        ->hasAttached($tool)
        ->create();

    $this->actingAs($user)
        ->get(route('dashboard.posters.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/posters/create')
            ->where('tags.0.id', $tag->id)
            ->where('tools.0.id', $tool->id));

    $this->get(route('dashboard.posters.edit', $poster))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/posters/edit')
            ->where('poster.tag_ids.0', $tag->id)
            ->where('poster.tool_ids.0', $tool->id)
            ->where('tags.0.id', $tag->id)
            ->where('tools.0.id', $tool->id));
});

test('poster creation rejects tag and tool IDs that do not exist', function () {
    $user = User::factory()->create();

    Storage::fake('public');
    Storage::fake('local');

    $this->actingAs($user)
        ->from(route('dashboard.posters.create'))
        ->post(route('dashboard.posters.store'), [
            'title' => 'Summer Assembly',
            'tag_ids' => [999],
            'tool_ids' => [999],
            'image' => UploadedFile::fake()->image('summer.jpg', 1200, 1800),
        ])
        ->assertSessionHasErrors(['tag_ids.0', 'tool_ids.0']);

    $this->assertDatabaseMissing('posters', ['title' => 'Summer Assembly']);
});

test('dashboard can publish and privately restore a poster', function () {
    $user = User::factory()->create();
    $poster = Poster::factory()->create([
        'is_public' => false,
        'published_at' => null,
    ]);

    $this->actingAs($user)
        ->patch(route('dashboard.posters.visibility', $poster), [
            'is_public' => true,
        ])
        ->assertRedirect();

    $poster->refresh();
    expect($poster->is_public)->toBeTrue()
        ->and($poster->published_at)->not->toBeNull();

    $publishedAt = $poster->published_at;

    $this->actingAs($user)
        ->patch(route('dashboard.posters.visibility', $poster), [
            'is_public' => false,
        ])
        ->assertRedirect();

    $poster->refresh();
    expect($poster->is_public)->toBeFalse()
        ->and($poster->published_at->equalTo($publishedAt))->toBeTrue();

    $this->actingAs($user)
        ->patch(route('dashboard.posters.visibility', $poster), [
            'is_public' => true,
        ])
        ->assertRedirect();

    $poster->refresh();
    expect($poster->published_at->equalTo($publishedAt))->toBeTrue();
});

test('authenticated admin can delete a poster and its files', function () {
    Storage::fake('public');
    Storage::fake('local');

    $user = User::factory()->create();
    $poster = Poster::factory()->create([
        'display_path' => 'posters/display/delete.webp',
        'master_path' => 'posters/master/delete.jpg',
    ]);
    Storage::disk('public')->put($poster->display_path, 'display');
    Storage::disk('local')->put($poster->master_path, 'master');

    $this->actingAs($user)
        ->delete(route('dashboard.posters.destroy', $poster))
        ->assertRedirect()
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Poster deleted successfully.',
        ]);

    $this->assertDatabaseMissing('posters', ['id' => $poster->id]);
    expect(Storage::disk('public')->exists($poster->display_path))->toBeFalse();
    expect(Storage::disk('local')->exists($poster->master_path))->toBeFalse();
});

test('authenticated admin can download a poster master file', function () {
    Storage::fake('local');

    $user = User::factory()->create();
    $poster = Poster::factory()->create([
        'master_path' => 'posters/master/original.jpg',
        'master_original_name' => 'original.jpg',
    ]);
    Storage::disk('local')->put($poster->master_path, 'master file contents');

    $this->actingAs($user)
        ->get(route('dashboard.posters.master', $poster))
        ->assertOk()
        ->assertDownload('original.jpg');
});

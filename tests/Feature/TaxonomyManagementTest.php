<?php

use App\Models\Category;
use App\Models\Poster;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

it('requires authentication to manage taxonomy', function () {
    $this->get('/dashboard/taxonomy')
        ->assertRedirect(route('login'));
});

it('renders all taxonomy collections for the authenticated admin', function () {
    $this->actingAs(User::factory()->create())
        ->get('/dashboard/taxonomy')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/taxonomy/index')
            ->has('categories')
            ->has('tags')
            ->has('tools'));
});

it('allows the admin to create rename and delete each taxonomy type', function (string $type, string $table) {
    $this->actingAs(User::factory()->create())
        ->post(route('dashboard.taxonomy.store', $type), [
            'name' => 'Editorial',
            'slug' => 'editorial',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas($table, [
        'name' => 'Editorial',
        'slug' => 'editorial',
    ]);

    $itemId = DB::table($table)->where('slug', 'editorial')->value('id');
    $poster = Poster::factory()->create();

    match ($type) {
        'categories' => $poster->update(['category_id' => $itemId]),
        'tags' => $poster->tags()->attach($itemId),
        'tools' => $poster->tools()->attach($itemId),
    };

    $this->patch(route('dashboard.taxonomy.update', [$type, $itemId]), [
        'name' => 'Editorial Design',
        'slug' => 'editorial-design',
    ])->assertRedirect();

    $this->assertDatabaseHas($table, [
        'id' => $itemId,
        'name' => 'Editorial Design',
        'slug' => 'editorial-design',
    ]);

    $this->delete(route('dashboard.taxonomy.destroy', [$type, $itemId]))
        ->assertRedirect();

    $this->assertDatabaseMissing($table, ['id' => $itemId]);

    if ($type === 'categories') {
        expect($poster->fresh()->category_id)->toBeNull();
    } else {
        $pivotTable = $type === 'tags' ? 'poster_tag' : 'poster_tool';
        $foreignKey = $type === 'tags' ? 'tag_id' : 'tool_id';

        $this->assertDatabaseMissing($pivotTable, [
            'poster_id' => $poster->id,
            $foreignKey => $itemId,
        ]);
    }
})->with([
    'categories' => ['categories', 'categories'],
    'tags' => ['tags', 'tags'],
    'tools' => ['tools', 'tools'],
]);

it('rejects duplicate taxonomy slugs', function () {
    Category::factory()->create(['slug' => 'editorial']);

    $this->actingAs(User::factory()->create())
        ->post(route('dashboard.taxonomy.store', 'categories'), [
            'name' => 'Editorial',
            'slug' => 'editorial',
        ])
        ->assertSessionHasErrors('slug');
});

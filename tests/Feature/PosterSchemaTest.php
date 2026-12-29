<?php

use Illuminate\Support\Facades\Schema;

test('poster catalog tables contain the archive fields', function () {
    foreach ([
        'categories',
        'tags',
        'tools',
        'posters',
        'poster_tag',
        'poster_tool',
        'creator_profiles',
    ] as $table) {
        expect(Schema::hasTable($table))->toBeTrue();
    }

    expect(Schema::hasColumns('posters', [
        'category_id',
        'title',
        'slug',
        'description',
        'display_path',
        'master_path',
        'master_original_name',
        'master_mime',
        'master_size',
        'width',
        'height',
        'is_public',
        'made_at',
        'published_at',
    ]))->toBeTrue();
});

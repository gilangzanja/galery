<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Tag;
use App\Models\Tool;
use Illuminate\Support\Collection;

class AdminTaxonomyService
{
    /**
     * @return array{
     *     categories: Collection<int, Category>,
     *     tags: Collection<int, Tag>,
     *     tools: Collection<int, Tool>
     * }
     */
    public function all(): array
    {
        return [
            'categories' => Category::query()->orderBy('sort_order')->orderBy('name')->get(['id', 'name', 'slug']),
            'tags' => Tag::query()->orderBy('name')->get(['id', 'name', 'slug']),
            'tools' => Tool::query()->orderBy('name')->get(['id', 'name', 'slug']),
        ];
    }

    public function save(
        string $type,
        string $name,
        string $slug,
        ?int $id = null,
    ): Category|Tag|Tool {
        $taxonomy = $this->resolve($type, $id);
        $taxonomy->fill([
            'name' => $name,
            'slug' => $slug,
        ]);
        $taxonomy->save();

        return $taxonomy;
    }

    public function delete(string $type, int $id): void
    {
        $this->resolve($type, $id)->delete();
    }

    private function resolve(string $type, ?int $id): Category|Tag|Tool
    {
        return match ($type) {
            'categories' => $id === null ? new Category : Category::query()->findOrFail($id),
            'tags' => $id === null ? new Tag : Tag::query()->findOrFail($id),
            'tools' => $id === null ? new Tool : Tool::query()->findOrFail($id),
            default => abort(404),
        };
    }
}

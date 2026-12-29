<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Poster;
use App\Models\Tag;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class PublicPosterQueryService
{
    /**
     * @param  array<int, string>  $tags
     * @return LengthAwarePaginator<int, Poster>
     */
    public function gallery(
        string $search = '',
        string $category = '',
        array $tags = [],
    ): LengthAwarePaginator {
        return Poster::query()
            ->public()
            ->with(['category', 'tags'])
            ->whereNotNull('published_at')
            ->when($search !== '', function ($query) use ($search): void {
                $normalizedSearch = strtolower($search);
                $query->where(function ($query) use ($normalizedSearch): void {
                    $query->whereRaw('lower(title) like ?', ["%{$normalizedSearch}%"])
                        ->orWhereRaw('lower(description) like ?', ["%{$normalizedSearch}%"]);
                });
            })
            ->when($category !== '', fn ($query) => $query->whereHas(
                'category',
                fn ($categoryQuery) => $categoryQuery->where('slug', $category),
            ))
            ->when($tags !== [], fn ($query) => $query->whereHas(
                'tags',
                fn ($tagQuery) => $tagQuery->whereIn('slug', $tags),
            ))
            ->orderBy('published_at')
            ->orderBy('id')
            ->paginate(12)
            ->withQueryString();
    }

    /**
     * @return Collection<int, Category>
     */
    public function categories(): Collection
    {
        return Category::query()
            ->whereHas('posters', fn ($query) => $query->where('is_public', true)->whereNotNull('published_at'))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['name', 'slug']);
    }

    /**
     * @return Collection<int, Tag>
     */
    public function tags(): Collection
    {
        return Tag::query()
            ->whereHas('posters', fn ($query) => $query->where('is_public', true)->whereNotNull('published_at'))
            ->orderBy('name')
            ->get(['name', 'slug']);
    }

    public function findPublicBySlug(string $slug): Poster
    {
        return Poster::query()
            ->public()
            ->with(['category', 'tags', 'tools'])
            ->where('slug', $slug)
            ->firstOrFail();
    }
}

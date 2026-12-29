<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Poster;
use App\Models\Tag;
use App\Models\Tool;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class AdminPosterQueryService
{
    /**
     * @return array{
     *     posters: LengthAwarePaginator<int, Poster>,
     *     stats: array{total: int, public: int, private: int},
     *     categories: Collection<int, Category>
     * }
     */
    public function dashboard(string $search, string $status): array
    {
        $posters = Poster::query()
            ->with(['category'])
            ->when($search !== '', function ($query) use ($search): void {
                $normalizedSearch = strtolower($search);
                $query->where(function ($query) use ($normalizedSearch): void {
                    $query->whereRaw('lower(title) like ?', ["%{$normalizedSearch}%"])
                        ->orWhereRaw('lower(description) like ?', ["%{$normalizedSearch}%"]);
                });
            })
            ->when($status === 'public', fn ($query) => $query->where('is_public', true))
            ->when($status === 'private', fn ($query) => $query->where('is_public', false))
            ->latest('updated_at')
            ->paginate(12)
            ->withQueryString();

        return [
            'posters' => $posters,
            'stats' => [
                'total' => Poster::query()->count(),
                'public' => Poster::query()->where('is_public', true)->count(),
                'private' => Poster::query()->where('is_public', false)->count(),
            ],
            'categories' => Category::query()
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'name']),
        ];
    }

    /**
     * @return Collection<int, Category>
     */
    public function categories(): Collection
    {
        return Category::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    /**
     * @return Collection<int, Tag>
     */
    public function tags(): Collection
    {
        return Tag::query()
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    /**
     * @return Collection<int, Tool>
     */
    public function tools(): Collection
    {
        return Tool::query()
            ->orderBy('name')
            ->get(['id', 'name']);
    }
}

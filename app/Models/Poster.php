<?php

namespace App\Models;

use Database\Factories\PosterFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Support\Carbon;

/**
 * @property-read Category|null $category
 * @property-read Collection<int, Tag> $tags
 * @property-read Collection<int, Tool> $tools
 * @property Carbon|null $made_at
 * @property Carbon|null $published_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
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
])]
class Poster extends Model
{
    /** @use HasFactory<PosterFactory> */
    use HasFactory;

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return BelongsToMany<Tag, $this, Pivot, 'pivot'> */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /** @return BelongsToMany<Tool, $this, Pivot, 'pivot'> */
    public function tools(): BelongsToMany
    {
        return $this->belongsToMany(Tool::class);
    }

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
            'made_at' => 'date',
            'published_at' => 'datetime',
        ];
    }

    /** @param Builder<Poster> $query
     * @return Builder<Poster>
     */
    public function scopePublic(Builder $query): Builder
    {
        return $query->where('is_public', true);
    }

    /** @param Builder<Poster> $query
     * @return Builder<Poster>
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where(function (Builder $query) use ($search): void {
            $query->where('title', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%");
        });
    }

    /** @param Builder<Poster> $query
     * @return Builder<Poster>
     */
    public function scopeInCategory(Builder $query, Category|int|string $category): Builder
    {
        if ($category instanceof Category) {
            return $query->whereBelongsTo($category);
        }

        if (is_int($category)) {
            return $query->where('category_id', $category);
        }

        return $query->whereHas('category', function (Builder $categoryQuery) use ($category): void {
            $categoryQuery->where('slug', $category);
        });
    }

    /**
     * @param  Builder<Poster>  $query
     * @param  array<int, string>  $tags
     * @return Builder<Poster>
     */
    public function scopeWithTags(Builder $query, array $tags): Builder
    {
        return $query->whereHas('tags', function (Builder $tagQuery) use ($tags): void {
            $tagQuery->whereIn('slug', $tags)
                ->orWhereIn('name', $tags);
        });
    }
}

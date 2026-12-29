<?php

namespace App\Models;

use Database\Factories\CreatorProfileFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $name
 * @property string|null $headline
 * @property string|null $bio
 * @property string|null $avatar_path
 * @property array<string, string>|null $links
 */
#[Fillable(['name', 'headline', 'bio', 'avatar_path', 'links'])]
class CreatorProfile extends Model
{
    /** @use HasFactory<CreatorProfileFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'links' => 'array',
        ];
    }
}

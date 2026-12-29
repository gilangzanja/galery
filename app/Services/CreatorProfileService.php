<?php

namespace App\Services;

use App\Models\CreatorProfile;

class CreatorProfileService
{
    public function current(): ?CreatorProfile
    {
        return CreatorProfile::query()->first();
    }

    /**
     * @param  array<string, string>  $links
     */
    public function save(
        string $name,
        string $headline,
        string $bio,
        array $links,
    ): CreatorProfile {
        $profile = $this->current() ?? new CreatorProfile;
        $profile->fill([
            'name' => $name,
            'headline' => filled($headline) ? $headline : null,
            'bio' => filled($bio) ? $bio : null,
            'links' => array_filter(
                $links,
                fn (string $url): bool => filled($url),
            ),
        ]);
        $profile->save();

        return $profile;
    }

    /**
     * @return array<int, array{label: string, url: string}>
     */
    public function publicLinks(CreatorProfile $profile): array
    {
        $labels = [
            'instagram' => 'Instagram',
            'behance' => 'Behance',
            'website' => 'Website',
        ];

        $links = [];

        foreach ($labels as $key => $label) {
            $url = $profile->links[$key] ?? null;

            if (
                is_string($url)
                && parse_url($url, PHP_URL_SCHEME) === 'https'
                && filter_var($url, FILTER_VALIDATE_URL) !== false
            ) {
                $links[] = ['label' => $label, 'url' => $url];
            }
        }

        return $links;
    }
}

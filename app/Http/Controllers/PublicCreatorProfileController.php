<?php

namespace App\Http\Controllers;

use App\Services\CreatorProfileService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Inertia\Inertia;
use Inertia\Response;

class PublicCreatorProfileController extends Controller
{
    public function show(CreatorProfileService $profileService): Response
    {
        $profile = $profileService->current();

        if ($profile === null) {
            throw (new ModelNotFoundException)->setModel('App\\Models\\CreatorProfile');
        }

        return Inertia::render('creator/show', [
            'profile' => [
                'name' => $profile->name,
                'headline' => $profile->headline,
                'bio' => $profile->bio,
                'avatar_url' => $profile->avatar_path
                    ? asset('storage/'.$profile->avatar_path)
                    : null,
                'links' => $profileService->publicLinks($profile),
            ],
        ]);
    }
}

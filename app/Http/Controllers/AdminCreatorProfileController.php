<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveCreatorProfileRequest;
use App\Services\CreatorProfileService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminCreatorProfileController extends Controller
{
    public function edit(CreatorProfileService $profileService): Response
    {
        $profile = $profileService->current();
        $profileData = [
            'name' => '',
            'headline' => '',
            'bio' => '',
            'links' => [],
        ];

        if ($profile !== null) {
            $profileData = [
                'name' => $profile->name,
                'headline' => $profile->headline ?? '',
                'bio' => $profile->bio ?? '',
                'links' => $profile->links ?? [],
            ];
        }

        return Inertia::render('dashboard/creator-profile/edit', [
            'profile' => $profileData,
        ]);
    }

    public function update(
        SaveCreatorProfileRequest $request,
        CreatorProfileService $profileService,
    ): RedirectResponse {
        $profileService->save(
            $request->string('name')->toString(),
            $request->string('headline')->toString(),
            $request->string('bio')->toString(),
            [
                'instagram' => $request->string('links.instagram')->toString(),
                'behance' => $request->string('links.behance')->toString(),
                'website' => $request->string('links.website')->toString(),
            ],
        );

        return back()->with('success', 'Creator profile saved.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePosterRequest;
use App\Http\Requests\UpdatePosterRequest;
use App\Http\Requests\VisibilityPosterRequest;
use App\Models\Poster;
use App\Services\AdminPosterQueryService;
use App\Services\PosterMutationService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdminPosterController extends Controller
{
    public function create(AdminPosterQueryService $queryService): Response
    {
        return Inertia::render('dashboard/posters/create', [
            'categories' => $queryService->categories()->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
            ]),
            'tags' => $queryService->tags()->map(fn ($tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
            ]),
            'tools' => $queryService->tools()->map(fn ($tool) => [
                'id' => $tool->id,
                'name' => $tool->name,
            ]),
        ]);
    }

    public function store(
        StorePosterRequest $request,
        PosterMutationService $mutationService,
    ): RedirectResponse {
        $mutationService->create(
            $request->validated(),
            $request->file('image'),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Poster created successfully.',
        ]);

        return to_route('dashboard');
    }

    public function edit(
        Poster $poster,
        AdminPosterQueryService $queryService,
    ): Response {
        return Inertia::render('dashboard/posters/edit', [
            'poster' => [
                'id' => $poster->id,
                'title' => $poster->title,
                'slug' => $poster->slug,
                'description' => $poster->description,
                'category_id' => $poster->category_id,
                'is_public' => $poster->is_public,
                'made_at' => $poster->made_at?->toDateString(),
                'display_url' => $poster->display_path
                    ? asset('storage/'.$poster->display_path)
                    : null,
                'tag_ids' => $poster->tags->modelKeys(),
                'tool_ids' => $poster->tools->modelKeys(),
            ],
            'categories' => $queryService->categories()->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
            ]),
            'tags' => $queryService->tags()->map(fn ($tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
            ]),
            'tools' => $queryService->tools()->map(fn ($tool) => [
                'id' => $tool->id,
                'name' => $tool->name,
            ]),
        ]);
    }

    public function update(
        UpdatePosterRequest $request,
        Poster $poster,
        PosterMutationService $mutationService,
    ): RedirectResponse {
        $mutationService->update(
            $poster,
            $request->validated(),
            $request->file('image'),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Poster updated successfully.',
        ]);

        return to_route('dashboard');
    }

    public function visibility(
        VisibilityPosterRequest $request,
        Poster $poster,
        PosterMutationService $mutationService,
    ): RedirectResponse {
        $mutationService->setVisibility(
            $poster,
            (bool) $request->validated('is_public'),
        );

        return back()->with('success', $poster->is_public
            ? 'Poster published.'
            : 'Poster changed to private.');
    }

    public function destroy(
        Poster $poster,
        PosterMutationService $mutationService,
    ): RedirectResponse {
        $mutationService->delete($poster);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Poster deleted successfully.',
        ]);

        return to_route('dashboard');
    }

    public function master(
        Poster $poster,
        PosterMutationService $mutationService,
    ): BinaryFileResponse {
        return $mutationService->downloadMaster($poster);
    }
}

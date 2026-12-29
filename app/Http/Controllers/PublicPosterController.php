<?php

namespace App\Http\Controllers;

use App\Models\Poster;
use App\Services\CreatorProfileService;
use App\Services\PublicPosterQueryService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class PublicPosterController extends Controller
{
    public function index(
        Request $request,
        PublicPosterQueryService $queryService,
        CreatorProfileService $profileService,
    ): Response {
        $search = $request->string('q')->trim()->toString();
        $category = $request->string('category')->trim()->toString();
        $tagInput = $request->input('tags', []);
        $tagInput = is_array($tagInput) ? $tagInput : [$tagInput];
        $tags = collect($tagInput)
            ->filter(fn ($tag) => is_string($tag))
            ->map(fn (string $tag) => trim($tag))
            ->filter()
            ->unique()
            ->values()
            ->all();

        $posters = $queryService->gallery($search, $category, $tags);
        $firstPosterNumber = $posters->firstItem() ?? 1;

        $posters->through(fn (Poster $poster, int $index) => [
            'number' => $firstPosterNumber + $index,
            'id' => $poster->id,
            'title' => $poster->title,
            'slug' => $poster->slug,
            'display_url' => $poster->display_path
                ? asset('storage/'.$poster->display_path)
                : null,
            'width' => $poster->width,
            'height' => $poster->height,
            'category' => $poster->category ? [
                'name' => $poster->category->name,
                'slug' => $poster->category->slug,
            ] : null,
            'tags' => $poster->tags->map(fn ($tag) => [
                'name' => $tag->name,
                'slug' => $tag->slug,
            ])->values(),
        ]);

        return Inertia::render('welcome', [
            'posters' => $posters,
            'categories' => $queryService->categories(),
            'tags' => $queryService->tags(),
            'creatorProfileAvailable' => $profileService->current() !== null,
            'filters' => [
                'q' => $search,
                'category' => $category,
                'tags' => $tags,
            ],
        ]);
    }

    public function show(
        string $slug,
        PublicPosterQueryService $queryService,
    ): Response {
        $poster = $queryService->findPublicBySlug($slug);

        return Inertia::render('gallery/show', [
            'poster' => [
                'id' => $poster->id,
                'title' => $poster->title,
                'slug' => $poster->slug,
                'description' => $poster->description,
                'display_url' => $poster->display_path
                    ? asset('storage/'.$poster->display_path)
                    : null,
                'width' => $poster->width,
                'height' => $poster->height,
                'made_at' => $poster->made_at
                    ? Carbon::parse($poster->made_at)->toDateString()
                    : null,
                'category' => $poster->category ? [
                    'name' => $poster->category->name,
                    'slug' => $poster->category->slug,
                ] : null,
                'tags' => $poster->tags->map(fn ($tag) => [
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                ])->values(),
                'tools' => $poster->tools->map(fn ($tool) => [
                    'name' => $tool->name,
                    'slug' => $tool->slug,
                ])->values(),
            ],
        ]);
    }
}

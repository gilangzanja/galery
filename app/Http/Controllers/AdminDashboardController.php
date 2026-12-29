<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminDashboardRequest;
use App\Models\Poster;
use App\Services\AdminPosterQueryService;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(
        AdminDashboardRequest $request,
        AdminPosterQueryService $queryService,
    ): Response {
        $search = $request->string('q')->trim()->toString();
        $status = $request->string('status')->toString();
        $data = $queryService->dashboard($search, $status ?: 'all');

        return Inertia::render('dashboard', [
            'stats' => $data['stats'],
            'posters' => $data['posters']->through(fn (Poster $poster): array => [
                'id' => $poster->id,
                'title' => $poster->title,
                'slug' => $poster->slug,
                'display_url' => $poster->display_path
                    ? asset('storage/'.$poster->display_path)
                    : null,
                'width' => $poster->width,
                'height' => $poster->height,
                'is_public' => $poster->is_public,
                'published_at' => $poster->published_at?->toISOString(),
                'updated_at' => $poster->updated_at?->toISOString(),
                'category' => $poster->category?->name,
            ]),
            'filters' => [
                'q' => $search,
                'status' => $status ?: 'all',
            ],
        ]);
    }
}

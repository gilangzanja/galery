<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveTaxonomyRequest;
use App\Services\AdminTaxonomyService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminTaxonomyController extends Controller
{
    public function index(AdminTaxonomyService $taxonomyService): Response
    {
        return Inertia::render('dashboard/taxonomy/index', $taxonomyService->all());
    }

    public function store(
        SaveTaxonomyRequest $request,
        AdminTaxonomyService $taxonomyService,
        string $type,
    ): RedirectResponse {
        $taxonomyService->save(
            $type,
            $request->string('name')->toString(),
            $request->string('slug')->toString(),
        );

        return back()->with('success', 'Taxonomy item created.');
    }

    public function update(
        SaveTaxonomyRequest $request,
        AdminTaxonomyService $taxonomyService,
        string $type,
        int $item,
    ): RedirectResponse {
        $taxonomyService->save(
            $type,
            $request->string('name')->toString(),
            $request->string('slug')->toString(),
            $item,
        );

        return back()->with('success', 'Taxonomy item updated.');
    }

    public function destroy(
        AdminTaxonomyService $taxonomyService,
        string $type,
        int $item,
    ): RedirectResponse {
        $taxonomyService->delete($type, $item);

        return back()->with('success', 'Taxonomy item deleted.');
    }
}

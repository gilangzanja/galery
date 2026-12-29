<?php

use App\Http\Controllers\AdminCreatorProfileController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AdminPosterController;
use App\Http\Controllers\AdminTaxonomyController;
use App\Http\Controllers\PublicCreatorProfileController;
use App\Http\Controllers\PublicPosterController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicPosterController::class, 'index'])->name('home');
Route::get('/about', [PublicCreatorProfileController::class, 'show'])
    ->name('creator.profile');
Route::get('/karya/{slug}', [PublicPosterController::class, 'show'])
    ->name('posters.show');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [AdminDashboardController::class, 'index'])
        ->name('dashboard');
    Route::get('dashboard/creator-profile', [AdminCreatorProfileController::class, 'edit'])
        ->name('dashboard.creator-profile.edit');
    Route::patch('dashboard/creator-profile', [AdminCreatorProfileController::class, 'update'])
        ->name('dashboard.creator-profile.update');
    Route::get('dashboard/taxonomy', [AdminTaxonomyController::class, 'index'])
        ->name('dashboard.taxonomy.index');
    Route::post('dashboard/taxonomy/{type}', [AdminTaxonomyController::class, 'store'])
        ->whereIn('type', ['categories', 'tags', 'tools'])
        ->name('dashboard.taxonomy.store');
    Route::patch('dashboard/taxonomy/{type}/{item}', [AdminTaxonomyController::class, 'update'])
        ->whereIn('type', ['categories', 'tags', 'tools'])
        ->whereNumber('item')
        ->name('dashboard.taxonomy.update');
    Route::delete('dashboard/taxonomy/{type}/{item}', [AdminTaxonomyController::class, 'destroy'])
        ->whereIn('type', ['categories', 'tags', 'tools'])
        ->whereNumber('item')
        ->name('dashboard.taxonomy.destroy');
    Route::get('dashboard/posters/create', [AdminPosterController::class, 'create'])
        ->name('dashboard.posters.create');
    Route::post('dashboard/posters', [AdminPosterController::class, 'store'])
        ->name('dashboard.posters.store');
    Route::get('dashboard/posters/{poster}/edit', [AdminPosterController::class, 'edit'])
        ->name('dashboard.posters.edit');
    Route::patch('dashboard/posters/{poster}', [AdminPosterController::class, 'update'])
        ->name('dashboard.posters.update');
    Route::patch('dashboard/posters/{poster}/visibility', [AdminPosterController::class, 'visibility'])
        ->name('dashboard.posters.visibility');
    Route::delete('dashboard/posters/{poster}', [AdminPosterController::class, 'destroy'])
        ->name('dashboard.posters.destroy');
    Route::get('dashboard/posters/{poster}/master', [AdminPosterController::class, 'master'])
        ->name('dashboard.posters.master');
});

require __DIR__.'/settings.php';

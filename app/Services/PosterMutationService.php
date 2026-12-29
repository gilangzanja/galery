<?php

namespace App\Services;

use App\Contracts\Services\ImageProcessor;
use App\Models\Poster;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class PosterMutationService
{
    public function __construct(
        private readonly ImageProcessor $processor,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, UploadedFile $image): Poster
    {
        $storedImage = null;

        try {
            DB::beginTransaction();
            $storedImage = (new PosterImageStorage($this->processor))->store($image);
            $isPublic = (bool) ($data['is_public'] ?? false);

            $poster = Poster::query()->create([
                'category_id' => $data['category_id'] ?? null,
                'title' => $data['title'],
                'slug' => $this->uniqueSlug(
                    isset($data['slug']) && $data['slug'] !== ''
                        ? (string) $data['slug']
                        : (string) $data['title'],
                ),
                'description' => $data['description'] ?? null,
                'display_path' => $storedImage->displayPath,
                'master_path' => $storedImage->masterPath,
                'master_original_name' => $storedImage->originalName,
                'master_mime' => $storedImage->mime,
                'master_size' => $storedImage->size,
                'width' => $storedImage->width,
                'height' => $storedImage->height,
                'is_public' => $isPublic,
                'made_at' => $data['made_at'] ?? null,
                'published_at' => $isPublic ? Carbon::instance(now()) : null,
            ]);
            $poster->tags()->sync($data['tag_ids'] ?? []);
            $poster->tools()->sync($data['tool_ids'] ?? []);

            DB::commit();

            return $poster;
        } catch (Throwable $exception) {
            DB::rollBack();

            if ($storedImage !== null) {
                Storage::disk('public')->delete($storedImage->displayPath);
                Storage::disk('local')->delete($storedImage->masterPath);
            }

            throw $exception;
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Poster $poster, array $data, ?UploadedFile $image = null): Poster
    {
        $storedImage = null;
        $oldDisplayPath = $poster->display_path;
        $oldMasterPath = $poster->master_path;

        try {
            DB::beginTransaction();

            if ($image !== null) {
                $storedImage = (new PosterImageStorage($this->processor))->store($image);
                $poster->display_path = $storedImage->displayPath;
                $poster->master_path = $storedImage->masterPath;
                $poster->master_original_name = $storedImage->originalName;
                $poster->master_mime = $storedImage->mime;
                $poster->master_size = $storedImage->size;
                $poster->width = $storedImage->width;
                $poster->height = $storedImage->height;
            }

            $isPublic = (bool) ($data['is_public'] ?? false);
            $poster->setAttribute('category_id', $data['category_id'] ?? null);
            $poster->title = $data['title'];
            $poster->slug = Str::slug((string) $data['slug']);
            $poster->description = $data['description'] ?? null;
            $poster->is_public = $isPublic;
            $poster->made_at = $data['made_at'] ?? null;
            $poster->tags()->sync($data['tag_ids'] ?? []);
            $poster->tools()->sync($data['tool_ids'] ?? []);

            if ($isPublic && $poster->published_at === null) {
                $poster->setAttribute('published_at', Carbon::instance(now()));
            }

            $poster->save();
            DB::commit();

            if ($storedImage !== null) {
                Storage::disk('public')->delete($oldDisplayPath);
                Storage::disk('local')->delete($oldMasterPath);
            }

            return $poster;
        } catch (Throwable $exception) {
            DB::rollBack();

            if ($storedImage !== null) {
                Storage::disk('public')->delete($storedImage->displayPath);
                Storage::disk('local')->delete($storedImage->masterPath);
            }

            throw $exception;
        }
    }

    public function setVisibility(Poster $poster, bool $isPublic): Poster
    {
        $poster->is_public = $isPublic;

        if ($isPublic && $poster->published_at === null) {
            $poster->setAttribute('published_at', Carbon::instance(now()));
        }

        $poster->save();

        return $poster;
    }

    public function delete(Poster $poster): void
    {
        $displayPath = $poster->display_path;
        $masterPath = $poster->master_path;

        $poster->delete();

        Storage::disk('public')->delete($displayPath);
        Storage::disk('local')->delete($masterPath);
    }

    public function downloadMaster(Poster $poster): BinaryFileResponse
    {
        abort_if(
            ! Storage::disk('local')->exists($poster->master_path),
            404,
        );

        return response()->download(
            Storage::disk('local')->path($poster->master_path),
            $poster->master_original_name,
        );
    }

    private function uniqueSlug(string $baseSlug): string
    {
        $baseSlug = Str::slug($baseSlug);
        $slug = $baseSlug;
        $suffix = 2;

        while (Poster::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}

<?php

namespace App\Services;

use App\Contracts\Services\ImageProcessor;
use App\DTOs\StoredPosterImage;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

final class PosterImageStorage
{
    public function __construct(
        private readonly ImageProcessor $processor,
        private readonly ?Filesystem $publicDisk = null,
        private readonly ?Filesystem $privateDisk = null,
    ) {
    }

    public function store(UploadedFile $file): StoredPosterImage
    {
        $processedImage = $this->processor->process($file);
        $publicDisk = $this->publicDisk ?? Storage::disk('public');
        $privateDisk = $this->privateDisk ?? Storage::disk('local');
        $id = (string) Str::uuid();
        $displayPath = "posters/display/{$id}.webp";
        $masterPath = "posters/master/{$id}.{$processedImage->masterExtension}";
        $masterStored = false;
        $displayStored = false;

        try {
            $masterStored = $privateDisk->put($masterPath, $processedImage->masterContents);
            if (! $masterStored) {
                throw new RuntimeException('Unable to store poster master image.');
            }

            $displayStored = $publicDisk->put($displayPath, $processedImage->displayContents);
            if (! $displayStored) {
                throw new RuntimeException('Unable to store poster display image.');
            }
        } catch (Throwable $exception) {
            if ($displayStored) {
                $publicDisk->delete($displayPath);
            }

            if ($masterStored) {
                $privateDisk->delete($masterPath);
            }

            throw $exception;
        }

        return new StoredPosterImage(
            displayPath: $displayPath,
            masterPath: $masterPath,
            originalName: $processedImage->originalName,
            mime: $processedImage->mime,
            size: $processedImage->size,
            width: $processedImage->width,
            height: $processedImage->height,
        );
    }
}

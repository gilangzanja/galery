<?php

use App\Contracts\Services\ImageProcessor;
use App\DTOs\ProcessedPosterImage;
use App\Services\PosterImageStorage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

it('stores a public display image and a private master image', function () {
    Storage::fake('public');
    Storage::fake('local');

    $processor = new class implements ImageProcessor
    {
        public function process(UploadedFile $file): ProcessedPosterImage
        {
            return new ProcessedPosterImage(
                displayContents: 'webp-display',
                masterContents: 'original-master',
                masterExtension: 'jpeg',
                originalName: $file->getClientOriginalName(),
                mime: 'image/jpeg',
                size: 15,
                width: 1200,
                height: 1800,
            );
        }
    };

    $storedImage = (new PosterImageStorage($processor))->store(
        UploadedFile::fake()->image('original.jpg', 1200, 1800),
    );

    expect($storedImage->displayPath)->toStartWith('posters/display/')
        ->and($storedImage->masterPath)->toStartWith('posters/master/')
        ->and($storedImage->originalName)->toBe('original.jpg')
        ->and($storedImage->mime)->toBe('image/jpeg')
        ->and($storedImage->width)->toBe(1200)
        ->and($storedImage->height)->toBe(1800);

    expect(Storage::disk('public')->exists($storedImage->displayPath))->toBeTrue();
    expect(Storage::disk('local')->exists($storedImage->masterPath))->toBeTrue();
});

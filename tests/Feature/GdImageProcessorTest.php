<?php

use App\Services\GdImageProcessor;
use Illuminate\Http\UploadedFile;

it('validates the image contents and creates a webp display derivative', function () {
    $file = UploadedFile::fake()->image('poster.jpg', 1200, 1800);

    $processedImage = (new GdImageProcessor)->process($file);

    expect($processedImage->displayContents)->toStartWith('RIFF')
        ->and($processedImage->masterContents)->not->toBeEmpty()
        ->and($processedImage->masterExtension)->toBe('jpg')
        ->and($processedImage->mime)->toBe('image/jpeg')
        ->and($processedImage->width)->toBe(1200)
        ->and($processedImage->height)->toBe(1800);
});

it('rejects files that are not valid supported images', function () {
    $file = UploadedFile::fake()->createWithContent('poster.txt', 'not-an-image');

    expect(fn () => (new GdImageProcessor)->process($file))
        ->toThrow(InvalidArgumentException::class);
});

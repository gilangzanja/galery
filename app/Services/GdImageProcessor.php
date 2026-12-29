<?php

namespace App\Services;

use App\Contracts\Services\ImageProcessor;
use App\DTOs\ProcessedPosterImage;
use Illuminate\Http\UploadedFile;
use InvalidArgumentException;
use RuntimeException;

final class GdImageProcessor implements ImageProcessor
{
    public function process(UploadedFile $file): ProcessedPosterImage
    {
        $path = $file->getRealPath();
        $imageInfo = $path === false ? false : getimagesize($path);

        if ($imageInfo === false || ! isset($imageInfo[0], $imageInfo[1], $imageInfo[2])) {
            throw new InvalidArgumentException('The uploaded file is not a supported image.');
        }

        $mime = image_type_to_mime_type($imageInfo[2]);
        $format = $this->formatForImageType($imageInfo[2]);
        $maxBytes = (int) config('posters.max_upload_bytes', 50 * 1024 * 1024);
        $minDimension = (int) config('posters.min_dimension', 1);
        $size = $file->getSize();

        if ($size === false || $size > $maxBytes) {
            throw new InvalidArgumentException('The uploaded image exceeds the maximum size.');
        }

        if ($imageInfo[0] < $minDimension || $imageInfo[1] < $minDimension) {
            throw new InvalidArgumentException('The uploaded image dimensions are too small.');
        }

        $source = @imagecreatefromstring((string) file_get_contents($path));
        if ($source === false) {
            throw new InvalidArgumentException('The uploaded image could not be decoded.');
        }

        $display = $this->createDisplayImage($source, $imageInfo[0], $imageInfo[1]);
        imagedestroy($source);

        ob_start();
        imagewebp($display, null, 82);
        $displayContents = ob_get_clean();
        imagedestroy($display);

        if ($displayContents === false || $displayContents === '') {
            throw new RuntimeException('The display image could not be encoded.');
        }

        $masterContents = file_get_contents($path);
        if ($masterContents === false) {
            throw new RuntimeException('The original image could not be read.');
        }

        return new ProcessedPosterImage(
            displayContents: $displayContents,
            masterContents: $masterContents,
            masterExtension: $format,
            originalName: $file->getClientOriginalName(),
            mime: $mime,
            size: $size,
            width: $imageInfo[0],
            height: $imageInfo[1],
        );
    }

    private function createDisplayImage(\GdImage $source, int $width, int $height): \GdImage
    {
        $maxDimension = (int) config('posters.display_max_dimension', 2400);
        $scale = min(1, $maxDimension / max($width, $height));
        $displayWidth = max(1, (int) round($width * $scale));
        $displayHeight = max(1, (int) round($height * $scale));
        $display = imagecreatetruecolor($displayWidth, $displayHeight);

        imagealphablending($display, false);
        imagesavealpha($display, true);
        imagecopyresampled(
            $display,
            $source,
            0,
            0,
            0,
            0,
            $displayWidth,
            $displayHeight,
            $width,
            $height,
        );

        return $display;
    }

    private function formatForImageType(int $imageType): string
    {
        return match ($imageType) {
            IMAGETYPE_JPEG => 'jpg',
            IMAGETYPE_PNG => 'png',
            IMAGETYPE_WEBP => 'webp',
            default => throw new InvalidArgumentException('The uploaded image format is not supported.'),
        };
    }
}

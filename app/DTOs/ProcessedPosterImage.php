<?php

namespace App\DTOs;

final readonly class ProcessedPosterImage
{
    public function __construct(
        public string $displayContents,
        public string $masterContents,
        public string $masterExtension,
        public string $originalName,
        public string $mime,
        public int $size,
        public int $width,
        public int $height,
    ) {
    }
}

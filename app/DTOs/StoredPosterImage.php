<?php

namespace App\DTOs;

final readonly class StoredPosterImage
{
    public function __construct(
        public string $displayPath,
        public string $masterPath,
        public string $originalName,
        public string $mime,
        public int $size,
        public int $width,
        public int $height,
    ) {
    }
}

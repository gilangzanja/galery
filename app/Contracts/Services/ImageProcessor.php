<?php

namespace App\Contracts\Services;

use App\DTOs\ProcessedPosterImage;
use Illuminate\Http\UploadedFile;

interface ImageProcessor
{
    public function process(UploadedFile $file): ProcessedPosterImage;
}

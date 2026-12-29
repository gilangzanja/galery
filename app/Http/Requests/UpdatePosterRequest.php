<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class UpdatePosterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160'],
            'slug' => ['required', 'string', 'max:180', 'unique:posters,slug,'.$this->route('poster')->id],
            'description' => ['nullable', 'string'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', 'distinct', 'exists:tags,id'],
            'tool_ids' => ['nullable', 'array'],
            'tool_ids.*' => ['integer', 'distinct', 'exists:tools,id'],
            'is_public' => ['nullable', 'boolean'],
            'made_at' => ['nullable', 'date'],
            'image' => [
                'nullable',
                File::types(['jpg', 'jpeg', 'png', 'webp'])
                    ->max(config('posters.max_upload_bytes', 50 * 1024 * 1024) / 1024),
            ],
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTaxonomyRequest extends FormRequest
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
        $type = $this->route('type');
        $table = match ($type) {
            'categories' => 'categories',
            'tags' => 'tags',
            'tools' => 'tools',
            default => abort(404),
        };
        $nameMax = $type === 'categories' ? 120 : 80;
        $slugMax = $type === 'categories' ? 140 : 100;

        return [
            'name' => ['required', 'string', 'max:'.$nameMax],
            'slug' => [
                'required',
                'string',
                'max:'.$slugMax,
                Rule::unique($table, 'slug')->ignore($this->route('item')),
            ],
        ];
    }
}

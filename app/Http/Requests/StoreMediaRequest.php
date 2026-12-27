<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isPatch = $this->isMethod('PATCH');
        $mediaId = $this->route('medium')?->id ?? $this->route('media');

        return [
            'title'     => $isPatch
                ? 'sometimes|string|max:255|unique:media,title,' . $mediaId
                : 'required|string|max:255|unique:media,title',
            'type'      => $isPatch
                ? 'sometimes|in:movie,series,novel'
                : 'required|in:movie,series,novel',
            'genre'     => $isPatch ? 'sometimes|string|max:100' : 'required|string|max:100',
            'year'      => $isPatch ? 'sometimes|integer|min:1900|max:2100' : 'required|integer|min:1900|max:2100',
            'duration'  => 'nullable|integer|min:1',
            'episodes'  => 'nullable|integer|min:1',
            'chapters'  => 'nullable|integer|min:1', // opsional
            'thumbnail' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required'  => 'Judul media wajib diisi',
            'title.unique'    => 'Judul media sudah terdaftar di FlipPlay',
            'type.in'         => 'Jenis media harus berupa movie, series, atau novel',
            'thumbnail.image' => 'File thumbnail harus berupa gambar',
            'thumbnail.mimes' => 'Format gambar harus jpg, jpeg, png, atau webp',
            'thumbnail.max'   => 'Ukuran gambar maksimal 10 MB',
        ];
    }
}

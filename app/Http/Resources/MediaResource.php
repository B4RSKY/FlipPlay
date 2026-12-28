<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'title'         => $this->title,
            'type'          => $this->type,
            'genre'         => $this->genre,
            'year'          => $this->year,
            'duration'      => $this->when($this->type === 'movie', $this->duration),
            'episodes'      => $this->when($this->type === 'series', $this->episodes),
            'chapters'      => $this->when($this->type === 'novel', $this->chapters),
            'thumbnail'     => $this->thumbnail,
            'thumbnail_url' => $this->thumbnail ? url(Storage::url($this->thumbnail)) : null,
            'status'        => $this->whenPivotLoaded('media_user', function () {
                return $this->pivot->status;
            }),
            'users'         => UserResource::collection($this->whenLoaded('users')),
        ];
    }
}

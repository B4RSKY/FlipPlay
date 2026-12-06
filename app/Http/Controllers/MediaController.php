<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $query = Media::query();

        if ($request->has('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        return MediaResource::collection($query->paginate(10));
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('media', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Media $medium)
    {
        $medium->load('users');
        return new MediaResource($medium);
    }

    public function update(StoreMediaRequest $request, Media $medium)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            if ($medium->thumbnail) {
                Storage::disk('public')->delete($medium->thumbnail);
            }
            $data['thumbnail'] = $request->file('thumbnail')->store('media', 'public');
        }

        $medium->update($data);
        return new MediaResource($medium);
    }

    public function destroy(Media $medium)
    {
        if ($medium->thumbnail) {
            Storage::disk('public')->delete($medium->thumbnail);
        }

        $medium->delete();
        return response()->json(['message' => 'Media berhasil dihapus']);
    }
}

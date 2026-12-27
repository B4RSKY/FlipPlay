<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function show(User $user)
    {
        $user->load('media');
        return new UserResource($user);
    }

    // Ambil daftar favorit/koleksi user yang sedang login
    public function myCollection()
    {
        $user = auth('api')->user();
        $user->load('media');

        return MediaResource::collection($user->media);
    }

    // Tambah media ke favorit user yang sedang login
    public function storeMyCollection(Request $request)
    {
        $request->validate([
            'media_id' => 'required|exists:media,id',
        ]);

        $user = auth('api')->user();

        if ($user->media()->where('media_id', $request->media_id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di daftar favorit',
            ], 409);
        }

        $user->media()->attach($request->media_id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke favorit',
        ], 201);
    }

    // Hapus media dari favorit user yang sedang login
    public function destroyMyCollection(Media $media)
    {
        $user = auth('api')->user();

        if (!$user->media()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media tidak ada di daftar favorit',
            ], 404);
        }

        $user->media()->detach($media->id);

        return response()->json([
            'message' => 'Media berhasil dihapus dari favorit',
        ], 200);
    }
}

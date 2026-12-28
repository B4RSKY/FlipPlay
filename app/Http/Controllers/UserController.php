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

    // 1 & 4. Ambil daftar koleksi user yang login (opsional filter ?status=...)
    public function myCollection(Request $request)
    {
        $request->validate([
            'status' => 'nullable|in:PLANNED,IN_PROGRESS,COMPLETED',
        ]);

        $user = auth('api')->user();
        $query = $user->media();

        if ($request->filled('status')) {
            $query->wherePivot('status', $request->status);
        }

        return MediaResource::collection($query->get());
    }

    // 2. Tambah media ke koleksi dengan status awal otomatis 'PLANNED'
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

        $user->media()->attach($request->media_id, [
            'status' => 'PLANNED',
        ]);

        // Ambil kembali media dari relasi agar pivot 'status' ikut termuat
        $media = $user->media()->where('media_id', $request->media_id)->first();

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi dengan status PLANNED',
            'data'    => new MediaResource($media),
        ], 201);
    }

    // 3. Ubah status media di koleksi pribadi user yang sedang login
    public function updateMyCollectionStatus(Request $request, Media $media)
    {
        $request->validate([
            'status' => 'required|in:PLANNED,IN_PROGRESS,COMPLETED',
        ]);

        $user = auth('api')->user();

        if (!$user->media()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media tidak ada di daftar favorit',
            ], 404);
        }

        $user->media()->updateExistingPivot($media->id, [
            'status' => $request->status,
        ]);

        return response()->json([
            'message' => 'Status koleksi berhasil diperbarui',
            'status'  => $request->status,
        ], 200);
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

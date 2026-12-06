<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// 1. PUBLIC ROUTES (Bisa diakses tanpa token)
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)->only(['index', 'show']);

// 2. PROTECTED ROUTES (Wajib login dengan Bearer Token JWT)
Route::middleware('auth:api')->group(function () {
    // Endpoint Auth terproteksi
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    // Endpoint Koleksi User (Bisa diakses user maupun creator)
    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    // 3. CREATOR STUDIO (Hanya bisa diakses oleh role 'creator')
    Route::middleware('role:creator')->group(function () {
        Route::apiResource('media', MediaController::class)->except(['index', 'show']);
    });
});

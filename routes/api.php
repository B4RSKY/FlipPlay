<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::get('media/stats', [MediaController::class, 'stats']);
Route::apiResource('media', MediaController::class)->only(['index', 'show']);

Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    Route::get('/collection', [UserController::class, 'myCollection']);
    Route::post('/collection', [UserController::class, 'storeMyCollection']);
    Route::get('/collection', [UserController::class, 'myCollection']);
    Route::patch('/collection/{media}', [UserController::class, 'updateMyCollectionStatus']);
    Route::delete('/collection/{media}', [UserController::class, 'destroyMyCollection']);

    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    Route::middleware('role:creator')->group(function () {
        Route::apiResource('media', MediaController::class)->except(['index', 'show']);
    });
});

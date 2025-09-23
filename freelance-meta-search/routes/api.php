<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ListingController;

Route::get('/ping', fn () => ['pong' => true]);
Route::get('/health', fn() => ['ok' => true, 'time' => now()->toISOString()]);
Route::get('/listings', [ListingController::class, 'index']);
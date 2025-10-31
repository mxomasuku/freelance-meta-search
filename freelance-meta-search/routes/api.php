<?php

use Illuminate\Support\Facades\Route;

// Controllers
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ListingController;
use App\Http\Controllers\ClientJobController;
use App\Http\Controllers\TalentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| These routes are stateless (token-based). Always call them as /api/...
| No CSRF required. Sanctum protects the authenticated group.
|
| Quick checks:
|   php artisan route:list --path=api
*/

// --- Health check (public) ---
Route::get('/health', fn () => response()->json([
    'ok'   => true,
    'time' => now()->toIso8601ZuluString(),
]));

// --- Public endpoints ---
Route::get('/listings', [ListingController::class, 'index']); // search meta listings

// --- Auth (public) ---
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);

// --- Authenticated (Sanctum) ---
Route::middleware('auth:sanctum')->group(function () {

    // session/token maintenance
    Route::get('/auth/me',      [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // ---- Client-only ----
    Route::middleware('role:client')->group(function () {
        // Post and manage your own jobs (examples; implement controllers)
        Route::post('/jobs',   [ClientJobController::class, 'store']);   // create a job
        Route::get('/jobs/my', [ClientJobController::class, 'myJobs']);  // list my jobs
        // Route::put('/jobs/{id}', [ClientJobController::class, 'update']);
        // Route::delete('/jobs/{id}', [ClientJobController::class, 'destroy']);
    });

    // ---- Talent-only ----
    Route::middleware('role:talent')->group(function () {
        Route::get('/preferences',  [TalentController::class, 'showPreferences']);
        Route::post('/preferences', [TalentController::class, 'updatePreferences']);
    });
});
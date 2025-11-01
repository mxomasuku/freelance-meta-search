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
| Sanctum handles authentication via personal access tokens.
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
Route::get('/listings', [ListingController::class, 'index']); // Meta job search

// --- Auth (public) ---
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);

// --- Authenticated (Sanctum-protected) ---
Route::middleware('auth:sanctum')->group(function () {

    // Session / token maintenance
    Route::get('/auth/me',      [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // ---- Client-only ----
    Route::middleware('role:client')->group(function () {

        // Create and manage your own job listings
        Route::post('/jobs',    [ClientJobController::class, 'store']);   // POST new job
        Route::get('/jobs/my',  [ClientJobController::class, 'myJobs']);  // GET current user's jobs
        // Optional future expansion
        // Route::put('/jobs/{id}', [ClientJobController::class, 'update']);
        // Route::delete('/jobs/{id}', [ClientJobController::class, 'destroy']);

        // Talent search (client-only)
        Route::get('/talent/search', [TalentController::class, 'search']); // GET search for talent
        // routes/api.php (inside the client-only group)
        Route::get('/talent/{id}', [TalentController::class, 'show']); // view single talent
    });

    // ---- Talent-only ----
    Route::middleware('role:talent')->group(function () {
        Route::get('/preferences',  [TalentController::class, 'showPreferences']);
        Route::post('/preferences', [TalentController::class, 'updatePreferences']);
    });
});
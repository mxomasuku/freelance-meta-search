<?php

use App\Http\Controllers\ClientJobController;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', fn(Request $r) => $r->user());

    // Client-only routes
    Route::middleware('role:client')->group(function () {
        Route::post('/jobs', [ClientJobController::class, 'store']);
        Route::get('/jobs/my', [ClientJobController::class, 'myJobs']);
    });

    // Talent-only routes
    Route::middleware('role:talent')->group(function () {
        Route::post('/preferences', [TalentController::class, 'updatePreferences']);
    });
});
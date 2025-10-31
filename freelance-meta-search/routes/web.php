<?php

use Illuminate\Support\Facades\Route;

// Serve the SPA shell for web routes (everything except /api/*)
Route::view('/', 'app');                           // your SPA blade
Route::view('/login', 'app');                      // direct hits to /login
Route::view('/register', 'app');                   // direct hits to /register

// Catch-all for any other client-side routes (except /api/*)
Route::get('/{any}', function () {
    return view('app');
})->where('any', '^(?!api).*$');
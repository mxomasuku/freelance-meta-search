<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * Usage example in routes:
     *   Route::get('/dashboard', ...)->middleware('role:client');
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        if (!$user || $user->role !== $role) {
            return response()->json(['error' => 'Forbidden. Role mismatch.'], 403);
        }

        return $next($request);
    }
}
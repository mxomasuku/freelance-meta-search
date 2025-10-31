<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use App\Models\User;

class AuthController extends Controller
{
    public function register(Request $req)
    {
        $data = $req->validate([
            'name'     => ['nullable','string','max:255'],
            'email'    => ['required','email','max:255','unique:users,email'],
            'password' => ['required','string','min:8'],
            'role'     => ['required', Rule::in(['client','talent'])],
            // Optional structured props:
            'preferences' => ['array'], // for talent
            'profile'     => ['array'], // for client
        ]);

        $user = User::create([
            'name'     => $data['name'] ?? null,
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
            'role'     => $data['role'],
            'preferences_json' => $data['preferences'] ?? null,
            'profile_json'     => $data['profile'] ?? null,
        ]);

        $token = $user->createToken('web')->plainTextToken;

        return response()->json([
            'user'       => $user,
            'token'      => $token,
            'token_type' => 'Bearer',
        ], 201);
    }

    public function login(Request $req)
    {
        $data = $req->validate([
            'email'    => ['required','email'],
            'password' => ['required','string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 422);
        }

        // Optionally delete old tokens: $user->tokens()->delete();
        $token = $user->createToken('web')->plainTextToken;

        return [
            'user'       => $user,
            'token'      => $token,
            'token_type' => 'Bearer',
        ];
    }

    public function me(Request $req)
    {
        return $req->user();
    }

    public function logout(Request $req)
    {
        // Invalidate the current token
        $req->user()->currentAccessToken()?->delete();

        return ['ok' => true];
    }
}
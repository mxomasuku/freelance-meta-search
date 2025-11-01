<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\TalentPreference;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class TalentController extends Controller
{
    // -----------------------------
    // GET /api/preferences  (role:talent)
    // -----------------------------
    public function showPreferences(Request $request)
    {
        $user = $request->user();

        // Double-check (routes already guard this)
        if ($user->role !== 'talent') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $prefs = TalentPreference::firstOrCreate(
            ['user_id' => $user->id],
            [
                'roles'       => [],
                'locations'   => [],
                'skills'      => [],
                'rate_type'   => 'unknown',
                'min_rate'    => null,
                'remote_only' => true,
            ]
        );

        return response()->json($prefs);
    }

    // -----------------------------
    // POST /api/preferences  (role:talent)
    // -----------------------------
    public function updatePreferences(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'talent') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'roles'       => 'sometimes|array',
            'roles.*'     => 'string|min:1|max:64',
            'locations'   => 'sometimes|array',
            'locations.*' => 'string|min:1|max:64',
            'skills'      => 'sometimes|array',
            'skills.*'    => 'string|min:1|max:64',
            'rate_type'   => 'sometimes|string|in:unknown,hourly,daily,monthly,yearly,fixed',
            'min_rate'    => 'sometimes|nullable|integer|min:0',
            'remote_only' => 'sometimes|boolean',
        ]);

        // Clean arrays
        foreach (['roles','locations','skills'] as $k) {
            if (isset($data[$k]) && is_array($data[$k])) {
                $data[$k] = array_values(array_unique(
                    array_filter(
                        array_map(fn($v) => trim((string)$v), $data[$k]),
                        fn($v) => $v !== ''
                    )
                ));
            }
        }

        // Upsert without nuking unspecified fields
        $prefs = TalentPreference::updateOrCreate(
            ['user_id' => $user->id],
            [
                'roles'       => Arr::get($data, 'roles',       DB::raw('roles')),
                'locations'   => Arr::get($data, 'locations',   DB::raw('locations')),
                'skills'      => Arr::get($data, 'skills',      DB::raw('skills')),
                'rate_type'   => Arr::get($data, 'rate_type',   'unknown'),
                'min_rate'    => Arr::exists($data, 'min_rate') ? $data['min_rate'] : DB::raw('min_rate'),
                'remote_only' => Arr::get($data, 'remote_only', DB::raw('remote_only')),
            ]
        );

        $prefs->refresh();

        return response()->json([
            'message' => 'Preferences saved.',
            'data'    => $prefs,
        ]);
    }

    // ------------------------------------------------------------
    // GET /api/talent/search?query=&location=&min_experience=
    // (client-only route per your routes/api.php)
    // ------------------------------------------------------------
    public function search(Request $req)
    {
        $qStr   = trim((string)$req->query('query', ''));
        $loc    = trim((string)$req->query('location', ''));
        $minExp = (int)$req->query('min_experience', 0); // optional, only if you later store it

        // Base: talent users + their preferences (LEFT JOIN)
        $query = User::query()
            ->where('users.role', 'talent')
            ->leftJoin('talent_preferences as tp', 'tp.user_id', '=', 'users.id')
            ->select([
                'users.id',
                'users.email',
                'users.role',
                'users.created_at',
                // if your users table has json columns, they will just be null if absent — harmless
                DB::raw('users.profile_json as profile_json'),
                DB::raw('tp.roles as tp_roles'),
                DB::raw('tp.locations as tp_locations'),
                DB::raw('tp.skills as tp_skills'),
                DB::raw('tp.rate_type as tp_rate_type'),
                DB::raw('tp.min_rate as tp_min_rate'),
                DB::raw('tp.remote_only as tp_remote_only'),
            ]);

        // Keyword search across email + preferences arrays (LIKE over JSON text = pragmatic + cross-DB)
        if ($qStr !== '') {
            $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $qStr) . '%';
            $query->where(function ($w) use ($like) {
                $w->where('users.email', 'like', $like)
                  ->orWhere('tp.roles', 'like', $like)
                  ->orWhere('tp.skills', 'like', $like);
            });
        }

        // Location filter: search locations array or (if present) profile_json
        if ($loc !== '') {
            $likeLoc = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $loc) . '%';
            $query->where(function ($w) use ($likeLoc) {
                $w->where('tp.locations', 'like', $likeLoc)
                  ->orWhere('users.profile_json', 'like', $likeLoc); // safe even if column missing (will be null)
            });
        }

        // Optional min_experience filter — only apply if you later add a numeric field.
        // Example (uncomment if you add `tp.experience_years` integer column):
        // if ($minExp > 0) {
        //     $query->where('tp.experience_years', '>=', $minExp);
        // }

        $rows = $query->orderByDesc('users.created_at')
            ->limit(60)
            ->get();

        // Normalize output to what your frontend expects
        $out = $rows->map(function ($r) {
            // joined columns come as strings from the query builder, decode safely
            $decode = function ($value, $fallback = []) {
                if (is_array($value)) return $value;
                if (is_string($value) && $value !== '') {
                    try { $d = json_decode($value, true, flags: JSON_THROW_ON_ERROR); return $d; }
                    catch (\Throwable $e) { return $fallback; }
                }
                return $fallback;
            };

            $prefs = [
                'roles'       => $decode($r->tp_roles),
                'locations'   => $decode($r->tp_locations),
                'skills'      => $decode($r->tp_skills),
                'rate_type'   => $r->tp_rate_type ?? 'unknown',
                'min_rate'    => $r->tp_min_rate !== null ? (int)$r->tp_min_rate : null,
                'remote_only' => (bool)($r->tp_remote_only ?? true),
            ];

            // profile_json is optional on users; decode if present
            $profileJson = null;
            if (isset($r->profile_json) && is_string($r->profile_json) && $r->profile_json !== '') {
                try { $profileJson = json_decode($r->profile_json, true, flags: JSON_THROW_ON_ERROR); }
                catch (\Throwable $e) { $profileJson = null; }
            }

            return [
                'id'               => $r->id,
                'email'            => $r->email,
                'role'             => $r->role,
                'created_at'       => $r->created_at,
                'preferences_json' => $prefs,
                'profile_json'     => $profileJson,
            ];
        });

        return response()->json($out->values());
    }

    // app/Http/Controllers/TalentController.php (add this method)
public function show(Request $request, $id)
{
    $user = \App\Models\User::query()
        ->where('role', 'talent')
        ->findOrFail($id);

    // If you have a separate TalentPreference model, include it:
    $pref = \App\Models\TalentPreference::where('user_id', $user->id)->first();

    return response()->json([
        'id'               => $user->id,
        'email'            => $user->email,
        'role'             => $user->role,
        'created_at'       => $user->created_at,
        // prefer dedicated table, fallback to JSON columns on users
        'preferences'      => $pref ? [
            'roles'       => $pref->roles ?? [],
            'locations'   => $pref->locations ?? [],
            'skills'      => $pref->skills ?? [],
            'rate_type'   => $pref->rate_type ?? 'unknown',
            'min_rate'    => $pref->min_rate,
            'remote_only' => $pref->remote_only ?? true,
            'years'       => $pref->years ?? null,
        ] : ($user->preferences_json ?? []),
        'profile'          => $user->profile_json ?? [],
    ]);
}
}
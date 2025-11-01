<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\User;

// app/Http/Controllers/TalentController.php
class TalentController extends Controller
{
    public function search(Request $req)
    {
        $q = trim($req->query('query', ''));
        $loc = trim($req->query('location', ''));
        $minExp = (int)$req->query('min_experience', 0);

        $base = User::query()->where('role', 'talent');

        if ($q !== '') {
            $base->where(function($w) use ($q) {
                $w->where('email','like',"%{$q}%")
                  ->orWhere('preferences_json','like',"%{$q}%");
            });
        }
        if ($loc !== '') {
            $base->where('profile_json','like',"%{$loc}%");
        }
        if ($minExp > 0) {
            // if you store experience in preferences_json -> { years: n }
            $base->whereRaw("json_extract(preferences_json, '$.years') >= ?", [$minExp]);
        }

        return $base->orderByDesc('created_at')
                    ->limit(60)
                    ->get(['id','email','role','preferences_json','profile_json','created_at']);
    }
}
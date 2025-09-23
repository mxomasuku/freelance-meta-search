<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function index(Request $r)
    {
        $q = Listing::query();

        if ($s = trim((string)$r->query('query',''))) {
            $q->where(function($w) use ($s) {
                $w->where('title','like',"%$s%")
                  ->orWhere('company','like',"%$s%");
            });
        }
        if ($rt = $r->query('rate_type'))  $q->where('rate_type',$rt);
        if ($min = $r->query('min_rate'))  $q->where('rate_min','>=',$min);
        if ($loc = $r->query('location'))  $q->where('location','like',"%$loc%");
        if ($age = (int)$r->query('max_age_days',0)) $q->where('posted_at','>=', now()->subDays($age));

        $q->orderByRaw('COALESCE(posted_at, created_at) DESC');
        return $q->paginate(20);
    }
}
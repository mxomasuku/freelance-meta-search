<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Listing;
use App\Models\Source;
use App\Services\ListingNormalizer;
use App\Services\Ingestors\RemotiveIngestor;
use App\Services\Ingestors\RemoteOkIngestor;
use App\Services\Ingestors\WwrRssIngestor;
use GuzzleHttp\Client;

class ListingController extends Controller
{
    public function index(Request $req)
    {
        $q        = trim($req->query('query', ''));
        $age      = (int) $req->query('max_age_days', 30);
        $refresh  = (bool) $req->boolean('refresh');   // ?refresh=1
        $perPage  = min(max((int) $req->query('per_page', 20), 1), 100);

        // 1) Query local DB first
        $base = Listing::query();

        if ($q !== '') {
            // SQLite stores JSON as TEXT, so LIKE works for simple contains-match
            $base->where(function ($w) use ($q) {
                $w->where('title', 'like', "%{$q}%")
                  ->orWhere('company', 'like', "%{$q}%")
                  ->orWhere('skills_json', 'like', "%{$q}%")
                  ->orWhere('tags_json', 'like', "%{$q}%");
            });
        }

        if ($age > 0) {
            $base->where('posted_at', '>=', now()->subDays($age));
        }

        $page = $base->orderByDesc('posted_at')->paginate($perPage);

        // 2) If forced refresh OR nothing found, fetch from multiple sources then re-query
        if (($refresh || $page->total() === 0) && $q !== '') {
            $client = new Client(['timeout' => 20]);

            $ingestors = [
                new RemotiveIngestor($client),
                new RemoteOkIngestor($client),
                new WwrRssIngestor($client),
            ];

            foreach ($ingestors as $ing) {
                $src = Source::updateOrCreate(
                    ['key' => $ing->sourceKey()],
                    ['name' => $ing->sourceName(), 'base_url' => $ing->baseUrl(), 'enabled' => true]
                );
                if (!$src->enabled) {
                    continue;
                }

                $dtos = $ing->fetch($q, ['limit' => 50]);

                foreach ($dtos as $dto) {
                    $arr = ListingNormalizer::toArray($dto, $src);
                    if (!empty($arr['url'])) {
                        Listing::updateOrCreate(['url' => $arr['url']], $arr);
                    }
                }
            }

            // Re-run the same query to return fresh results
            $page = $base->orderByDesc('posted_at')->paginate($perPage);
        }

        return response()->json($page);
    }
}
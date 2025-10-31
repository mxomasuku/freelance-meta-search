<?php

namespace App\Services\Ingestors;

use App\Services\DTOs\ListingDTO;
use Carbon\Carbon;
use GuzzleHttp\Client;

class RemotiveIngestor implements SourceIngestor
{
    public function __construct(private ?Client $http = null)
    {
        $this->http = $http ?? new Client(['timeout' => 20]);
    }

    public function sourceKey(): string
    {
        return 'remotive';
    }

    public function sourceName(): string
    {
        return 'Remotive Jobs';
    }

    public function baseUrl(): ?string
    {
        return 'https://remotive.com';
    }

    public function fetch(string $query, array $opts = []): array
    {
        $limit = (int)($opts['limit'] ?? 50);
        $url = 'https://remotive.com/api/remote-jobs?search=' . urlencode($query) . "&limit={$limit}";

        $resp = $this->http->get($url);
        $json = json_decode((string)$resp->getBody(), true);

        $jobs = $json['jobs'] ?? [];

        $out = [];
        foreach ($jobs as $r) {
            $out[] = new ListingDTO(
                title:   $r['title'] ?? 'Untitled',
                company: $r['company_name'] ?? null,
                url:     $r['url'] ?? '',
                location:$r['candidate_required_location'] ?? null,
                rateType:'unknown',
                rateMin: null,
                rateMax: null,
                skills:  $r['tags'] ?? [],
                tags:    [$r['job_type'] ?? 'remote'],
                postedAt: isset($r['publication_date'])
                    ? Carbon::parse($r['publication_date'])
                    : null,
                raw:     $r
            );
        }

        return $out;
    }
}
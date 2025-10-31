<?php
namespace App\Services\Ingestors;

use App\Services\DTOs\ListingDTO;
use Carbon\Carbon;
use GuzzleHttp\Client;

class RemoteOkIngestor implements SourceIngestor
{
    public function __construct(private Client $http) {}
    public function sourceKey(): string { return 'remoteok'; }
    public function sourceName(): string { return 'RemoteOK'; }
    public function baseUrl(): ?string { return 'https://remoteok.com'; }

    public function fetch(string $query, array $opts = []): array
    {
        $limit = (int)($opts['limit'] ?? 50);
        $resp = $this->http->get('https://remoteok.com/api');
        $json = json_decode((string)$resp->getBody(), true) ?? [];

        // Filter out header/meta rows
        $rows = array_values(array_filter($json, fn($r) => is_array($r) && isset($r['position'], $r['url'])));

        $q = mb_strtolower(trim($query));
        if ($q !== '') {
            $rows = array_filter($rows, function ($r) use ($q) {
                $hay = mb_strtolower(($r['position'] ?? '').' '.($r['company'] ?? '').' '.implode(' ', $r['tags'] ?? []));
                return str_contains($hay, $q);
            });
        }
        $rows = array_slice($rows, 0, $limit);

        $out = [];
        foreach ($rows as $r) {
            $out[] = new ListingDTO(
                title:   $r['position'] ?? 'Untitled',
                company: $r['company'] ?? null,
                url:     $r['url'] ?? '',
                location:$r['location'] ?? null,
                rateType:'unknown',
                rateMin: null,
                rateMax: null,
                skills:  $r['tags'] ?? [],
                tags:    [$r['job_type'] ?? 'remote'],
                postedAt: isset($r['date']) ? Carbon::parse($r['date']) : null,
                raw:     $r
            );
        }
        return $out;
    }
}
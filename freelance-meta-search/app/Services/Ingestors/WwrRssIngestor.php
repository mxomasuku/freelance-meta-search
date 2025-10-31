<?php

namespace App\Services\Ingestors;

use App\Services\DTOs\ListingDTO;
use Carbon\Carbon;
use GuzzleHttp\Client;

class WwrRssIngestor implements SourceIngestor
{
    public function __construct(private ?Client $http = null)
    {
        $this->http = $http ?? new Client(['timeout' => 20]);
    }

    public function sourceKey(): string { return 'wwr'; }
    public function sourceName(): string { return 'We Work Remotely'; }
    public function baseUrl(): ?string { return 'https://weworkremotely.com'; }

    /** @return ListingDTO[] */
    public function fetch(string $query, array $opts = []): array
    {
        $limit = (int)($opts['limit'] ?? 50);

        $resp = $this->http->get(
            'https://weworkremotely.com/categories/remote-full-stack-programming-jobs.rss',
            ['headers' => ['Accept' => 'application/rss+xml']]
        );

        $xml  = @simplexml_load_string((string)$resp->getBody());
        if (!$xml || !isset($xml->channel->item)) return [];

        $items = [];
        foreach ($xml->channel->item as $it) {
            $title = (string)$it->title;
            $link  = (string)$it->link;
            $desc  = (string)$it->description;
            $date  = (string)$it->pubDate;
            $company = null;

            // Titles often "Company — Role"
            if (str_contains($title, '—')) {
                [$company, $role] = array_map('trim', explode('—', $title, 2));
                $title = $role ?: $title;
            }

            $items[] = [
                'title'   => $title,
                'company' => $company,
                'url'     => $link,
                'desc'    => strip_tags($desc),
                'date'    => $date,
            ];
        }

        $q = mb_strtolower(trim($query));
        if ($q !== '') {
            $items = array_filter($items, function ($r) use ($q) {
                $hay = mb_strtolower(($r['title'] ?? '').' '.($r['company'] ?? '').' '.($r['desc'] ?? ''));
                return str_contains($hay, $q);
            });
        }

        $items = array_slice(array_values($items), 0, $limit);

        $out = [];
        foreach ($items as $r) {
            $out[] = new ListingDTO(
                title:    $r['title'] ?? 'Untitled',
                company:  $r['company'] ?? null,
                url:      $r['url'] ?? '',
                location: null,
                rateType: 'unknown',
                rateMin:  null,
                rateMax:  null,
                skills:   [],
                tags:     ['remote'],
                postedAt: !empty($r['date']) ? Carbon::parse($r['date']) : null,
                raw:      $r
            );
        }
        return $out;
    }
}
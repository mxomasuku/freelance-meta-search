<?php

namespace App\Services\Ingestors;

use App\Services\DTOs\ListingDTO;
use Carbon\Carbon;
use GuzzleHttp\Client;

class RemotiveIngestor implements SourceIngestor
{
  public function __construct(private Client $http = new Client()) {}

  public function sourceKey(): string { return 'remotive'; }

  /** @return ListingDTO[] */
  public function fetch(string $query, array $filters = []): array
  {
    $res = $this->http->get('https://remotive.com/api/remote-jobs', [
      'query'   => ['search' => $query, 'limit' => $filters['limit'] ?? 100],
      'headers' => ['Accept' => 'application/json'],
      'timeout' => 15,
    ]);
    $data = json_decode($res->getBody()->getContents(), true);

    $out = [];
    foreach ($data['jobs'] ?? [] as $j) {
      $out[] = new ListingDTO(
        title:    $j['title'] ?? 'Untitled',
        company:  $j['company_name'] ?? null,
        url:      $j['url'],
        location: $j['candidate_required_location'] ?? null,
        rateType: 'unknown',
        rateMin:  null,
        rateMax:  null,
        skills:   $j['tags'] ?? [],
        tags:     array_filter([$j['job_type'] ?? null]),
        postedAt: !empty($j['publication_date']) ? Carbon::parse($j['publication_date']) : null,
        raw:      $j
      );
    }
    return $out;
  }
}
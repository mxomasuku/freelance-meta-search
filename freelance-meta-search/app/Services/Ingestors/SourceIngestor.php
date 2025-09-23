<?php

namespace App\Services\Ingestors;

use App\Services\DTOs\ListingDTO;

interface SourceIngestor {
  /** @return ListingDTO[] */
  public function fetch(string $query, array $filters = []): array;
  public function sourceKey(): string;
}
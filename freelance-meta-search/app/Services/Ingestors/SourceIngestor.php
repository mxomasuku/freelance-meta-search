<?php
namespace App\Services\Ingestors;
use App\Services\DTOs\ListingDTO;

interface SourceIngestor {
    public function sourceKey(): string;
    public function sourceName(): string;
    public function baseUrl(): ?string;
    /** @return ListingDTO[] */
    public function fetch(string $query, array $opts = []): array;
}
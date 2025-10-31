<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use GuzzleHttp\Client;
use App\Models\Source;
use App\Models\Listing;
use App\Services\ListingNormalizer;
use App\Services\Ingestors\SourceIngestor;
use App\Services\Ingestors\RemotiveIngestor;
use App\Services\Ingestors\RemoteOkIngestor;
use App\Services\Ingestors\WwrRssIngestor;

class IngestQuery extends Command
{
    protected $signature   = 'ingest:query {q* : Search terms} {--limit=100}';
    protected $description = 'Fetch listings from multiple sources for a query and upsert into DB';

    public function handle(): int
    {
        $query = trim(implode(' ', $this->argument('q')));
        $limit = (int) $this->option('limit') ?: 100;

        $client = new Client(['timeout' => 20, 'headers' => ['Accept' => 'application/json']]);

        /** @var SourceIngestor[] $ingestors */
        $ingestors = [
            new RemotiveIngestor($client),
            new RemoteOkIngestor($client),
            new WwrRssIngestor($client),
        ];

        $total = 0;

        foreach ($ingestors as $ing) {
            // Ensure a Source row exists/enabled for this ingestor
            $src = Source::updateOrCreate(
                ['key' => $ing->sourceKey()],
                ['name' => $ing->sourceName(), 'base_url' => $ing->baseUrl() ?? null, 'enabled' => true]
            );
            if (!$src->enabled) {
                $this->warn("Source '{$src->key}' disabled, skipping.");
                continue;
            }

            $this->info("Fetching {$ing->sourceKey()} for '{$query}'...");
            $dtos = $ing->fetch($query, ['limit' => $limit]);

            foreach ($dtos as $dto) {
                $arr = ListingNormalizer::toArray($dto, $src);
                if (!empty($arr['url'])) {
                    Listing::updateOrCreate(['url' => $arr['url']], $arr);
                    $total++;
                }
            }
        }

        $this->info("Done. Upserted ~{$total} listings.");
        return self::SUCCESS;
    }
}
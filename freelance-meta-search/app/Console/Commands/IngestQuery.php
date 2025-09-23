<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Source;
use App\Models\Listing;
use App\Services\ListingNormalizer;
use App\Services\Ingestors\RemotiveIngestor;
use GuzzleHttp\Client;

class IngestQuery extends Command
{
    protected $signature = 'ingest:query {q* : Search terms} {--limit=100}';
    protected $description = 'Fetch listings from sources for a query and upsert into DB';

    public function handle(): int
    {
        $query = implode(' ', $this->argument('q'));
        $limit = (int)$this->option('limit');

        // ensure the 'remotive' source exists (or update it)
        $source = Source::updateOrCreate(
            ['key' => 'remotive'],
            ['name' => 'Remotive Jobs', 'base_url' => 'https://remotive.com', 'enabled' => true]
        );

        $ingestors = [
            new RemotiveIngestor(new Client()),
        ];

        $total = 0;

        foreach ($ingestors as $ing) {
            if ($ing->sourceKey() !== 'remotive') continue; // placeholder for future sources
            if (!$source->enabled) { $this->warn('remotive disabled'); continue; }

            $this->info("Fetching {$ing->sourceKey()} for '{$query}'...");
            $dtos = $ing->fetch($query, ['limit' => $limit]);

            foreach ($dtos as $dto) {
                $arr = ListingNormalizer::toArray($dto, $source);
                Listing::updateOrCreate(['url' => $arr['url']], $arr);
                $total++;
            }
        }

        $this->info("Done. Upserted ~{$total} listings.");
        return self::SUCCESS;
    }
}
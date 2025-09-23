<?php

namespace App\Services;

use App\Models\Source;
use App\Services\DTOs\ListingDTO;
use Illuminate\Support\Str;

class ListingNormalizer {
  public static function toArray(ListingDTO $d, Source $source): array {
    $host = parse_url($d->url, PHP_URL_HOST) ?? '';
    $path = parse_url($d->url, PHP_URL_PATH) ?? '';
    return [
      'source_id'   => $source->id,
      'title'       => $d->title,
      'company'     => $d->company,
      'url'         => $d->url,
      'location'    => $d->location,
      'rate_type'   => $d->rateType,
      'rate_min'    => $d->rateMin,
      'rate_max'    => $d->rateMax,
      'skills_json' => $d->skills,
      'tags_json'   => $d->tags,
      'posted_at'   => $d->postedAt,
      'raw_json'    => $d->raw,
      'dedupe_hash' => sha1(Str::lower($d->title).'|'.($d->company ?? '')."|$host$path"),
      'updated_at'  => now(),
      'created_at'  => now(),
    ];
  }
}
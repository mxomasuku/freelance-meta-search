<?php

namespace App\Services\DTOs;

use Carbon\Carbon;

final class ListingDTO {
  public function __construct(
    public string $title,
    public ?string $company,
    public string $url,
    public ?string $location,
    public string $rateType,     // hourly|fixed|unknown
    public ?float $rateMin,
    public ?float $rateMax,
    public array $skills,
    public array $tags,
    public ?Carbon $postedAt,
    public array $raw
  ) {}
}
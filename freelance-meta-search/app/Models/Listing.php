<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Listing extends Model
{
    protected $fillable = [
        'source_id','title','company','url','location','rate_type',
        'rate_min','rate_max','skills_json','tags_json','posted_at','raw_json','dedupe_hash'
    ];

    protected $casts = [
        'skills_json' => 'array',
        'tags_json'   => 'array',
        'posted_at'   => 'datetime',
        'raw_json'    => 'array',
    ];

    public function source()
    {
        return $this->belongsTo(Source::class);
    }
}
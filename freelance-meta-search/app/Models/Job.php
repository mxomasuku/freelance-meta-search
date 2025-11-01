<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Job extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'title',
        'company',
        'location',
        'rate_type',
        'rate_min',
        'rate_max',
        'skills_json',
        'description',
        'remote_ok',
        'status',
    ];

    protected $casts = [
        'skills_json' => 'array',
        'remote_ok'   => 'boolean',
    ];

    // Each job belongs to a client (user)
    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }
}
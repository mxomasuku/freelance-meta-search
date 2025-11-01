<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TalentPreference extends Model
{
    protected $fillable = [
        'user_id', 'roles', 'locations', 'skills', 'rate_type', 'min_rate', 'remote_only',
    ];

    protected $casts = [
        'roles'       => 'array',
        'locations'   => 'array',
        'skills'      => 'array',
        'min_rate'    => 'integer',
        'remote_only' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
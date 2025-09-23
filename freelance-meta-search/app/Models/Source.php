<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Source extends Model
{
    protected $fillable = ['key','name','base_url','enabled'];

    public function listings()
    {
        return $this->hasMany(Listing::class);
    }
}
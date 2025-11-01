<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Facades\Hash;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Mass-assignable attributes.
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'preferences_json', // optional if you still keep these on users
        'profile_json',
        'email_verified_at',
    ];

    /**
     * Hidden attributes for arrays / JSON.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Attribute casting.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'preferences_json'  => 'array',
        'profile_json'      => 'array',
    ];

    /**
     * Always hash passwords when setting.
     */
    public function setPasswordAttribute($value): void
    {
        if ($value && !str_starts_with($value, '$2y$')) {
            $this->attributes['password'] = Hash::make($value);
        } else {
            // already hashed (e.g., seeding)
            $this->attributes['password'] = $value;
        }
    }

    /**
     * One-to-one: a talent user may have a separate preferences row.
     */
    public function talentPreference()
    {
        return $this->hasOne(TalentPreference::class, 'user_id');
    }
}
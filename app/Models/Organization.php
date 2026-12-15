<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Cashier\Billable;

class Organization extends Model
{
    use Billable, HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'country_code',
        'base_currency',
        'default_locale',
        'default_target_margin_percent',
        'is_demo',
        'trial_ends_at',
        'billing_email',
        'tax_id',
        'billing_address',
    ];

    protected static function booted(): void
    {
        static::creating(function (Organization $org) {
            if (! $org->is_demo && $org->trial_ends_at === null) {
                $org->trial_ends_at = now()->addDays((int) config('marginbridge_plans.trial_days', 14));
            }
        });
    }

    protected function casts(): array
    {
        return [
            'default_target_margin_percent' => 'decimal:2',
            'is_demo' => 'boolean',
            'trial_ends_at' => 'datetime',
        ];
    }

    public function stripeEmail(): ?string
    {
        return $this->billing_email;
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot(['role', 'is_active'])
            ->withTimestamps();
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }

    public function mappingTemplates(): HasMany
    {
        return $this->hasMany(MappingTemplate::class);
    }

    public function importBatches(): HasMany
    {
        return $this->hasMany(ImportBatch::class);
    }

    public function projectExceptions(): HasMany
    {
        return $this->hasMany(ProjectException::class);
    }
}

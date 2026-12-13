<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Organization extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'country_code',
        'base_currency',
        'default_locale',
        'default_target_margin_percent',
        'is_demo',
    ];

    protected function casts(): array
    {
        return [
            'default_target_margin_percent' => 'decimal:2',
            'is_demo' => 'boolean',
        ];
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
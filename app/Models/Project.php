<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'code',
        'name',
        'client_name',
        'country_code',
        'location',
        'currency',
        'starts_at',
        'ends_at',
        'contract_value_net',
        'budget_cost_net',
        'target_margin_percent',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'date',
            'ends_at' => 'date',
            'contract_value_net' => 'decimal:2',
            'budget_cost_net' => 'decimal:2',
            'target_margin_percent' => 'decimal:2',
        ];
    }

    public function timeEntries(): HasMany
    {
        return $this->hasMany(TimeEntry::class);
    }

    public function invoiceLines(): HasMany
    {
        return $this->hasMany(InvoiceLine::class);
    }

    public function costEntries(): HasMany
    {
        return $this->hasMany(CostEntry::class);
    }

    public function exceptions(): HasMany
    {
        return $this->hasMany(ProjectException::class);
    }
}
<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CostEntry extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'project_id',
        'import_batch_id',
        'source_row_number',
        'external_reference',
        'raw_project_code',
        'cost_date',
        'category',
        'supplier_ref',
        'amount_type',
        'net_amount',
        'gross_amount',
        'currency',
        'description',
        'dedup_fingerprint',
    ];

    protected function casts(): array
    {
        return [
            'source_row_number' => 'integer',
            'cost_date' => 'date',
            'net_amount' => 'decimal:2',
            'gross_amount' => 'decimal:2',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function importBatch(): BelongsTo
    {
        return $this->belongsTo(ImportBatch::class);
    }
}
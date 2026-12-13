<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TimeEntry extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'project_id',
        'import_batch_id',
        'invoiced_line_id',
        'source_row_number',
        'external_reference',
        'raw_project_code',
        'work_date',
        'worker_ref',
        'hours',
        'approval_status',
        'billable',
        'client_rate_net',
        'internal_cost_rate',
        'currency',
        'description',
        'dedup_fingerprint',
    ];

    protected function casts(): array
    {
        return [
            'source_row_number' => 'integer',
            'work_date' => 'date',
            'hours' => 'decimal:2',
            'billable' => 'boolean',
            'client_rate_net' => 'decimal:2',
            'internal_cost_rate' => 'decimal:2',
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

    public function invoicedLine(): BelongsTo
    {
        return $this->belongsTo(InvoiceLine::class, 'invoiced_line_id');
    }
}
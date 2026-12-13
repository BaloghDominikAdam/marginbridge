<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InvoiceLine extends Model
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
        'invoice_number',
        'invoice_type',
        'issue_date',
        'due_date',
        'counterparty',
        'amount_type',
        'net_amount',
        'gross_amount',
        'currency',
        'payment_status',
        'paid_amount',
        'paid_at',
        'description',
        'dedup_fingerprint',
    ];

    protected function casts(): array
    {
        return [
            'source_row_number' => 'integer',
            'issue_date' => 'date',
            'due_date' => 'date',
            'net_amount' => 'decimal:2',
            'gross_amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'paid_at' => 'date',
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

    public function timeEntries(): HasMany
    {
        return $this->hasMany(TimeEntry::class, 'invoiced_line_id');
    }
}
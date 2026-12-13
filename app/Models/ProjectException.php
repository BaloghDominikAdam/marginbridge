<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectException extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'project_id',
        'import_batch_id',
        'assigned_user_id',
        'resolved_by',
        'exception_code',
        'rule_key',
        'severity',
        'title',
        'reason',
        'estimated_impact_net',
        'currency',
        'status',
        'source_row_number',
        'external_reference',
        'dedup_key',
        'detected_at',
        'resolved_at',
    ];

    protected function casts(): array
    {
        return [
            'estimated_impact_net' => 'decimal:2',
            'source_row_number' => 'integer',
            'detected_at' => 'datetime',
            'resolved_at' => 'datetime',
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

    public function assignedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_user_id');
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }
}
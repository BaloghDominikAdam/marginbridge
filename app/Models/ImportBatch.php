<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ImportBatch extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'mapping_template_id',
        'uploaded_by',
        'batch_code',
        'import_type',
        'original_filename',
        'stored_path',
        'file_hash',
        'mapping_template_name',
        'status',
        'total_rows',
        'imported_rows',
        'skipped_rows',
        'error_rows',
        'duplicate_suspects',
        'imported_at',
    ];

    protected function casts(): array
    {
        return [
            'total_rows' => 'integer',
            'imported_rows' => 'integer',
            'skipped_rows' => 'integer',
            'error_rows' => 'integer',
            'duplicate_suspects' => 'integer',
            'imported_at' => 'datetime',
        ];
    }

    public function mappingTemplate(): BelongsTo
    {
        return $this->belongsTo(MappingTemplate::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function rows(): HasMany
    {
        return $this->hasMany(ImportBatchRow::class);
    }
}
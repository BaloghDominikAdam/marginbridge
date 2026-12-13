<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mapping_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('import_type', 32); // timesheets, invoices, costs
            $table->string('source_system_hint')->nullable();
            $table->jsonb('column_map');
            $table->jsonb('options')->nullable(); // delimiter, date_format, decimal_separator, amount_type_default
            $table->timestamps();

            $table->index(['organization_id', 'import_type']);
        });

        Schema::create('import_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mapping_template_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('batch_code', 64);
            $table->string('import_type', 32); // timesheets, invoices, costs
            $table->string('original_filename');
            $table->string('stored_path')->nullable();
            $table->string('file_hash', 64);
            $table->string('mapping_template_name')->nullable();
            $table->string('status', 32)->default('pending'); // pending, validated, completed, completed_with_warnings, failed
            $table->unsignedInteger('total_rows')->default(0);
            $table->unsignedInteger('imported_rows')->default(0);
            $table->unsignedInteger('skipped_rows')->default(0);
            $table->unsignedInteger('error_rows')->default(0);
            $table->unsignedInteger('duplicate_suspects')->default(0);
            $table->timestamp('imported_at')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'batch_code']);
            $table->index(['organization_id', 'file_hash']);
            $table->index(['organization_id', 'import_type', 'status']);
        });

        Schema::create('import_batch_rows', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('import_batch_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('row_number');
            $table->string('row_fingerprint', 64)->nullable();
            $table->string('status', 32); // valid, imported, warning, error, duplicate_suspect, skipped
            $table->jsonb('raw_payload');
            $table->jsonb('normalized_payload')->nullable();
            $table->jsonb('issues')->nullable();
            $table->timestamps();

            $table->index(['import_batch_id', 'row_number']);
            $table->index(['organization_id', 'row_fingerprint']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('import_batch_rows');
        Schema::dropIfExists('import_batches');
        Schema::dropIfExists('mapping_templates');
    }
};
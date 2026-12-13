<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_exceptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('import_batch_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('assigned_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('exception_code', 64);
            $table->string('rule_key', 64); // unbilled_approved_hours, unassigned_cost, missing_cost_rate, low_margin, budget_exceeded, overdue_invoice, duplicate_suspect
            $table->string('severity', 16)->default('warning'); // critical, warning, info
            $table->string('title');
            $table->text('reason');
            $table->decimal('estimated_impact_net', 14, 2)->nullable();
            $table->string('currency', 3)->nullable();
            $table->string('status', 24)->default('open'); // open, acknowledged, resolved, ignored
            $table->unsignedInteger('source_row_number')->nullable();
            $table->string('external_reference', 128)->nullable();
            $table->string('dedup_key', 128)->nullable();
            $table->timestamp('detected_at')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'exception_code']);
            $table->index(['organization_id', 'status', 'severity']);
            $table->index(['organization_id', 'rule_key']);
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 64); // import.uploaded, import.confirmed, exception.resolved, project.updated, cost.assigned, member.role_changed
            $table->string('entity_type', 64)->nullable();
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'created_at']);
            $table->index(['entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('project_exceptions');
    }
};
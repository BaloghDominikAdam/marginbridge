<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoice_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('import_batch_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('source_row_number')->nullable();
            $table->string('external_reference', 128)->nullable();
            $table->string('raw_project_code', 64)->nullable();
            $table->string('invoice_number', 128);
            $table->string('invoice_type', 16)->default('outgoing'); // outgoing, incoming
            $table->date('issue_date');
            $table->date('due_date')->nullable();
            $table->string('counterparty');
            $table->string('amount_type', 16)->default('net'); // net, gross, unknown
            $table->decimal('net_amount', 14, 2)->nullable();
            $table->decimal('gross_amount', 14, 2)->nullable();
            $table->string('currency', 3)->default('EUR');
            $table->string('payment_status', 24)->default('unknown'); // paid, partially_paid, unpaid, overdue, unknown
            $table->decimal('paid_amount', 14, 2)->nullable();
            $table->date('paid_at')->nullable();
            $table->text('description')->nullable();
            $table->string('dedup_fingerprint', 64)->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'project_id', 'invoice_type']);
            $table->index(['organization_id', 'invoice_number']);
            $table->index(['organization_id', 'dedup_fingerprint']);
        });

        Schema::create('time_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('import_batch_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('invoiced_line_id')->nullable()->constrained('invoice_lines')->nullOnDelete();
            $table->unsignedInteger('source_row_number')->nullable();
            $table->string('external_reference', 128)->nullable();
            $table->string('raw_project_code', 64)->nullable();
            $table->date('work_date');
            $table->string('worker_ref', 64); // Pszeudonimizált azonosító, pl. WRK-104
            $table->decimal('hours', 8, 2);
            $table->string('approval_status', 24)->default('approved'); // approved, pending, rejected
            $table->boolean('billable')->default(true);
            $table->decimal('client_rate_net', 12, 2)->nullable(); // NULL = hiányzó adat, SOHA nem 0!
            $table->decimal('internal_cost_rate', 12, 2)->nullable(); // NULL = hiányzó adat, SOHA nem 0!
            $table->string('currency', 3)->default('EUR');
            $table->text('description')->nullable();
            $table->string('dedup_fingerprint', 64)->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'project_id', 'work_date']);
            $table->index(['organization_id', 'approval_status', 'billable']);
            $table->index(['organization_id', 'dedup_fingerprint']);
        });

        Schema::create('cost_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()->constrained()->nullOnDelete(); // NULL = árva költség!
            $table->foreignId('import_batch_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('source_row_number')->nullable();
            $table->string('external_reference', 128)->nullable();
            $table->string('raw_project_code', 64)->nullable();
            $table->date('cost_date');
            $table->string('category', 32)->default('other'); // labour, subcontractor, accommodation, travel, material, equipment, other
            $table->string('supplier_ref', 128)->nullable();
            $table->string('amount_type', 16)->default('net'); // net, gross, unknown
            $table->decimal('net_amount', 14, 2)->nullable();
            $table->decimal('gross_amount', 14, 2)->nullable();
            $table->string('currency', 3)->default('EUR');
            $table->text('description')->nullable();
            $table->string('dedup_fingerprint', 64)->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'project_id', 'cost_date']);
            $table->index(['organization_id', 'category']);
            $table->index(['organization_id', 'dedup_fingerprint']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cost_entries');
        Schema::dropIfExists('time_entries');
        Schema::dropIfExists('invoice_lines');
    }
};
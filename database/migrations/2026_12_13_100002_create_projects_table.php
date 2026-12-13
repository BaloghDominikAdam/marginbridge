<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('code', 64);
            $table->string('name');
            $table->string('client_name');
            $table->string('country_code', 2)->default('HU');
            $table->string('location')->nullable();
            $table->string('currency', 3)->default('EUR');
            $table->date('starts_at')->nullable();
            $table->date('ends_at')->nullable();
            $table->decimal('contract_value_net', 14, 2)->nullable();
            $table->decimal('budget_cost_net', 14, 2)->nullable();
            $table->decimal('target_margin_percent', 5, 2)->default(18.00);
            $table->string('status', 32)->default('Active'); // Draft, Active, On hold, Completed, Archived
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
            $table->index(['organization_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
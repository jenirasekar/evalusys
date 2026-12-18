<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('bonus_applications', function (Blueprint $table) {
        $table->id();
        $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
        $table->foreignId('category_id')->constrained('eval_categories')->restrictOnDelete();
        $table->foreignId('rule_id')->nullable()->constrained('scoring_rules')->nullOnDelete();
        $table->string('academic_term', 30);
        $table->string('title');
        $table->text('description')->nullable();
        $table->decimal('requested_points', 6, 2);
        $table->decimal('approved_points', 6, 2)->nullable();
        $table->string('status', 30)->default('pending_first_tier'); // pending_first_tier | returned | pending_second_tier | approved | rejected
        $table->foreignId('first_tier_reviewer_id')->nullable()->constrained('users')->nullOnDelete();
        $table->text('first_tier_comment')->nullable();
        $table->timestamp('first_tier_reviewed_at')->nullable();
        $table->foreignId('second_tier_reviewer_id')->nullable()->constrained('users')->nullOnDelete();
        $table->text('second_tier_comment')->nullable();
        $table->timestamp('second_tier_reviewed_at')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bonus_applications');
    }
};

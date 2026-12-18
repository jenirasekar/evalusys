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
        Schema::create('disciplinary_deductions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('category_id')->constrained('eval_categories')->onDelete('cascade');
            $table->string('academic_term', 30);
            $table->text('reason');
            $table->decimal('deduction_points', 6, 2);
            $table->date('incident_date')->nullable();
            $table->foreignId('recorded_by')->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('disciplinary_deductions');
    }
};

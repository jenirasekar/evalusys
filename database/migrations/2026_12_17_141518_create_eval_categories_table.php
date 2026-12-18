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
        Schema::create('eval_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('type', ['base', 'bonus', 'deduction']);
            $table->decimal('weight', 5, 2)->default(100);
            $table->decimal('max_points', 6, 2)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eval_categories');
    }
};

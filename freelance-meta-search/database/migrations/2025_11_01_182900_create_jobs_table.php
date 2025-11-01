<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jobs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('users')->onDelete('cascade');
            $table->string('title');
            $table->string('company')->nullable();
            $table->string('location')->nullable();
            $table->string('rate_type')->default('unknown');
            $table->decimal('rate_min', 10, 2)->nullable();
            $table->decimal('rate_max', 10, 2)->nullable();
            $table->json('skills_json')->nullable();
            $table->text('description')->nullable();
            $table->boolean('remote_ok')->default(true);
            $table->string('status')->default('open');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jobs');
    }
};
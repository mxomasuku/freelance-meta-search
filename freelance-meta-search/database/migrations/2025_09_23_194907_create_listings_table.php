<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('listings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('source_id')->constrained()->cascadeOnDelete();

            $t->string('title');
            $t->string('company')->nullable();

            // Original job posting link
            $t->string('url')->unique();

            $t->string('location')->nullable();

            // Rate info
            $t->enum('rate_type', ['hourly', 'fixed', 'unknown'])->default('unknown');
            $t->decimal('rate_min', 10, 2)->nullable();
            $t->decimal('rate_max', 10, 2)->nullable();

            // Flexible metadata
            $t->json('skills_json')->nullable();   // e.g. ["react","firebase"]
            $t->json('tags_json')->nullable();     // e.g. ["remote","contract"]

            $t->timestamp('posted_at')->nullable();

            // Keep full raw API payload
            $t->json('raw_json');

            // For deduplication across sources
            $t->string('dedupe_hash')->index();

            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('listings');
    }
};
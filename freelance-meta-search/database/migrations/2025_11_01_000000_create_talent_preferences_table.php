<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('talent_preferences', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->unique(); // 1 row per user
            $table->json('roles')->nullable();      // ["react","node"]
            $table->json('locations')->nullable();  // ["remote","Harare"]
            $table->json('skills')->nullable();     // ["react","aws"]
            $table->string('rate_type')->default('unknown'); // hourly|daily|monthly|yearly|fixed|unknown
            $table->integer('min_rate')->nullable();
            $table->boolean('remote_only')->default(true);
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('talent_preferences');
    }
};
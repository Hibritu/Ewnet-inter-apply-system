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
        Schema::create('internship_applications', function (Blueprint $table) {
            $table->id();
           $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
           $table->string('category'); // removed ->after('user_id') — not valid here
            $table->string('education_Institution'); 
             $table->string('skills'); 
            $table->enum('type', ['remote', 'on-site'])->default('remote');
            $table->text('cover_letter');
            $table->string('linkedin_link');
           $table->string('contact');
           $table->string('image');

            $table->string('email');
            $table->string('username');
            $table->string('github_link');
            $table->string('portfolio_link');
            $table->string('cv_path');
            $table->enum('status', [
                'pending',
                'under_review',
                'interview_scheduled',
                'offer_sent',
                'accepted',
                'rejected',
                'completed'
            ])->default('pending');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('internship_applications');
    }
};

<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory; // ✅ Correct
use Illuminate\Database\Eloquent\Model;

class InternshipApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'cover_letter',
        'category',
        'education_Institution',
        'skills',
        'email',
        'username',
        'github_link',
        'portfolio_link',
        'cv_path',
        'type',
        'status',
        'image',           // ✅ New field
        'contact',         // ✅ New field
        'linkedin_link',
    ];

    // Relationship (optional, assuming you have User model)
    public function user()
    {
        return $this->belongsTo(User::class);
    }
        public function getCvUrlAttribute()
    {
        return $this->cv_path ? asset('storage/' . $this->cv_path) : null;
    }

    // Accessor for Image public URL
    public function getImageUrlAttribute()
    {
        return $this->image ? asset('storage/' . $this->image) : null;
    }
}

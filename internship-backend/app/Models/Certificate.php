<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'file_path',
        'start_date',
        'end_date',
    ];

    protected $appends = ['name', 'email', 'category'];

    // === Relationships ===

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // === Accessors ===

    public function getNameAttribute()
    {
        return $this->user?->name ?? 'N/A';
    }

    public function getEmailAttribute()
    {
        return $this->user?->email ?? 'N/A';
    }

    public function getCategoryAttribute()
    {
        $application = InternshipApplication::where('user_id', $this->user_id)
            ->where('status', 'completed')
            ->whereDate('start_date', '<=', $this->end_date)
            ->whereDate('end_date', '>=', $this->start_date)
            ->latest()
            ->first();

        return $application?->category ?? 'Intern';
    }
}

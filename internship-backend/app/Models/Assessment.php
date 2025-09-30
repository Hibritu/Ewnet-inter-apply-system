<?php
// app/Models/Assessment.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Assessment extends Model
{
    protected $fillable = [
        'title',
        'instructions',
        'internship_application_id',
    ];

    public function internshipApplication()
    {
        return $this->belongsTo(InternshipApplication::class);
    }

    public function submissions()
    {
        return $this->hasMany(Submission::class);
    }
}

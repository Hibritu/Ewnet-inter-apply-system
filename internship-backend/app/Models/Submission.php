<?php
// app/Models/Submission.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Submission extends Model
{
    protected $fillable = [
        'assessment_id',
        'user_id',
        'github_link',
    ];

    public function assessment()
    {
        return $this->belongsTo(Assessment::class);
    }

   
    // App\Models\Submission.php

public function user()
{
    return $this->belongsTo(\App\Models\User::class);
}

}

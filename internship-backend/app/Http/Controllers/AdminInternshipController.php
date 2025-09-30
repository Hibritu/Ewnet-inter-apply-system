<?php

namespace App\Http\Controllers;
use App\Models\Assessment;
use App\Models\Submission;
use Illuminate\Http\Request;
use App\Models\Internship;
use App\Models\InternshipApplication;
use App\Notifications\ApplicationStatusChanged;
use App\Models\User;

class AdminInternshipController extends Controller
{
    public function internships()
    {
        $internships = Internship::all();
        return response()->json(['internships' => $internships]);
    }
 public function applications()
{
    $applications = InternshipApplication::with('user')->latest()->get();

    foreach ($applications as $app) {
        // CV URL
        $app->cv_url = $app->cv_path ? \Storage::url($app->cv_path) : null;

        // Image URL
        $app->image_url = $app->image ? \Storage::url($app->image) : null;
    }

    return response()->json(['applications' => $applications]);
}

  public function updateStatus(Request $request, $id)
{
    $application = InternshipApplication::findOrFail($id);
    $application->status = $request->status;
    $application->save();

    
    
 

        // 🔔 Send email notification
       
        
     $application->user->notify(new ApplicationStatusChanged($request->status));

    return response()->json(['message' => 'Status updated']);
}
    public function show($id)
    {
        $internship = Internship::findOrFail($id);
        return response()->json(['internship' => $internship]);
    }

}

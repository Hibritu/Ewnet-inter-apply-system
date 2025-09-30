<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\InternshipApplication;
use App\Models\User;
use App\Notifications\NewApplicationSubmitted;

class InternshipApplicationController extends Controller
{
    // 🔍 List all applications (Admin only)
    public function index(Request $request)
{
    $user = $request->user();

    if (!$user || $user->role !== 'admin') {
        return response()->json(['message' => 'Forbidden'], 403);
    }

    $applications = InternshipApplication::with('user')->latest()->get();

    foreach ($applications as $application) {
        $application->cv_url = Storage::url($application->cv_path);
        $application->image_url = Storage::url($application->image); 
    }

    return response()->json(['applications' => $applications]);
}


    // 📝 Apply for internship (guest or logged-in user)
    public function apply(Request $request)
    {
      $request->validate([
    'cover_letter' => 'required|string',
    'category' => 'required|string|in:frontend Developer,backend Developer,fullStack Developer,mobile app Developer',
    'email' => 'required|email',
    'education_Institution' => 'required|string',
    'skills' => 'required|string',
    'username' => 'required|string|max:255',
    'portfolio_link' => 'required|url',
    'linkedin_link'=>'required|url',
    'contact' => 'required|numeric', // ✅ Fixed
    'image' => 'required|image|mimes:jpeg,png,jpg|max:2048', 
    'github_link' => 'required|url',
    'type' => 'nullable|in:remote,on-site',
    'cv' => 'required|file|mimes:pdf|max:2048',
]);


        $user = auth()->user();

        if (!$user) {
            $user = User::firstOrCreate(
                ['email' => $request->email],
                [
                    'name' => $request->username,
                    'password' => bcrypt('12345678'),
                    'role' => 'user',
                ]
            );
        }

        $existingApplication = InternshipApplication::where('user_id', $user->id)->first();
        if ($existingApplication) {
            $existingApplication->cv_url = Storage::url($existingApplication->cv_path);
            return response()->json([
                'message' => 'You have already submitted an application.',
                'application' => $existingApplication,
            ], 409);
        }

        // ✅ Correct CV upload using public disk
        $cvPath = $request->file('cv')->store('cvs', 'public'); // stores in storage/app/public/cvs
        $imagePath = $request->file('image')->store('images', 'public');
        // 💾 Save application
        $application = InternshipApplication::create([
            'user_id' => $user->id,
            'cover_letter' => $request->cover_letter,
            'category' => $request->category,
           'education_Institution' => $request->education_Institution,
            'skills' => $request->skills,
            'image' => $imagePath,         // ✅ New
            'contact' => $request->contact,
            'email' => $request->email,
            'username' => $request->username,
            'portfolio_link' => $request->portfolio_link,
            'linkedin_link'=> $request->linkedin_link,
            'github_link' => $request->github_link,
            'cv_path' => $cvPath, // Don't add "public/" prefix manually!
            'type' => $request->type,
            'status' => 'pending',
        ]);
// create user account email password 12345678
// ✅ If new user, send credentials
if (!$request->user()) {
    // Send a notification or email to the newly created user
    $user->notify(new \App\Notifications\UserCreatedWithPassword('12345678'));
}

// 🔔 Notify user   say   view result in go to website by use send email and password  
   // 🔔 Notify admins
       
  User::where('role', 'admin')->each(function ($admin) use ($user) {
    $admin->notify(new NewApplicationSubmitted($user->name));
});



        $application->load('user');
        $application->cv_url = Storage::url($application->cv_path);
        $application->image_url = Storage::url($application->image);
        return response()->json([
            'message' => 'Application submitted successfully',
            'application' => $application,
        ]);
    }

    // 🔄 Update application
    public function update(Request $request, $id)
    {
        $application = InternshipApplication::findOrFail($id);

        $request->validate([
            'cover_letter' => 'sometimes|required|string',
            'category' => 'sometimes|required|in:frontend Developer,backend Developer,fullStack Developer,mobile app Developer',
            'username' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email',
            'portfolio_link' => 'sometimes|required|url',
            'github_link' => 'sometimes|required|url',
            'cv' => 'sometimes|file|mimes:pdf|max:2048',
        ]);

        if ($request->hasFile('cv')) {
            Storage::delete($application->cv_path);
            $application->cv_path = $request->file('cv')->store('cvs', 'public');
        }

        $application->update($request->only([
            'cover_letter', 'category', 'email', 'username', 'portfolio_link', 'github_link',
        ]));

        $application->cv_url = Storage::url($application->cv_path);

        return response()->json([
            'message' => 'Application updated successfully',
            'application' => $application,
        ]);
    }

    // ❌ Delete application
    public function destroy($id)
    {
        $application = InternshipApplication::findOrFail($id);
        Storage::delete($application->cv_path);
        $application->delete();

        return response()->json(['message' => 'Application deleted successfully']);
    }

    // 👤 Get current user's application
    public function myApplication(Request $request)
{
    $user = $request->user();

    if (!$user) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    $application = InternshipApplication::where('user_id', $user->id)->latest()->first();

    if (!$application) {
        return response()->json(['message' => 'No application found']);
    }

    $application->cv_url = Storage::url($application->cv_path);
    $application->image_url = Storage::url($application->image); 

    return response()->json($application);
}

}

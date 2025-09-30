<?php
// app/Http/Controllers/AssessmentController.php
namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\InternshipApplication;
use App\Models\Submission;
use Illuminate\Http\Request;

class AssessmentController extends Controller
{
    // ADMIN: Assign assessment
    public function store(Request $request, $applicationId)
    {
        $request->validate([
            'title' => 'required|string',
            'instructions' => 'nullable|string',
        ]);

        $application = InternshipApplication::with('user')->findOrFail($applicationId);

        if ($application->status !== 'accepted') {
            return response()->json(['message' => 'Only accepted applications can receive assessments.'], 403);
        }

        $assessment = Assessment::create([
            'internship_application_id' => $application->id,
            'title' => $request->title,
            'instructions' => $request->instructions,
        ]);

        return response()->json([
            'message' => 'Assessment assigned successfully',
            'assessment' => $assessment,
        ]);
    }

    // USER: View assigned assessment
    public function show($applicationId)
    {
        $assessment = Assessment::where('internship_application_id', $applicationId)->first();

        if (!$assessment) {
            return response()->json(['message' => 'No assessment found.'], 404);
        }

        return response()->json([
            'assessment' => $assessment,
        ]);
    }

    // USER: Submit GitHub link
    
public function submit(Request $request, $assessmentId)
{
    $request->validate([
        'github_link' => 'required|url',
    ]);

    // Find the assessment
    $assessment = Assessment::findOrFail($assessmentId);

    // Get linked internship application
    $application = $assessment->internshipApplication;

    // Ensure the assessment has an application and is accepted
    if (!$application || $application->status !== 'accepted') {
        return response()->json(['message' => 'You cannot submit for this assessment.'], 403);
    }

    // Prevent duplicate submissions (optional)
    $existing = Submission::where('assessment_id', $assessment->id)
                          ->where('user_id', $application->user_id)
                          ->first();

    if ($existing) {
        return response()->json(['message' => 'You have already submitted.'], 409);
    }

    // Create submission using application user_id
    $submission = Submission::create([
        'assessment_id' => $assessment->id,
        'user_id' => $application->user_id,
        'github_link' => $request->github_link,
    ]);

    return response()->json([
        'message' => 'Submission successful',
        'submission' => $submission,
    ]);
}
public function viewSubmissions($assessmentId)
{
    $assessment = Assessment::with(['submissions.user'])->findOrFail($assessmentId);

    $submissions = $assessment->submissions->map(function ($submission) {
        return [
            'user_name' => $submission->user->name ?? 'N/A',
            'user_email' => $submission->user->email ?? 'N/A',
            'github_link' => $submission->github_link,
            'submitted_at' => $submission->created_at->toDateTimeString(),
        ];
    });

    return response()->json([
        'assessment_id' => $assessment->id,
        'assessment_title' => $assessment->title ?? null,
        'submissions' => $submissions,
    ]);
}
}

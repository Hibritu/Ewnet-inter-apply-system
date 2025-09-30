<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\User;
use App\Models\InternshipApplication;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;

class CertificateController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    // ✅ Generate certificate for a completed internship
    public function generate(Request $request, $applicationId)
    {
        $user = auth()->user();

        if ($user->id != $applicationId && $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $targetUser = User::findOrFail($applicationId);

        $application = InternshipApplication::where('user_id', $applicationId)
            ->where('status', 'completed')
            ->latest()
            ->first();

        if (!$application) {
            return response()->json(['message' => 'No completed internship found for this user.'], 404);
        }

        $startDate = $request->start_date ?? now()->subMonth()->format('Y-m-d');
        $endDate = $request->end_date ?? now()->format('Y-m-d');
        $category = $application->category ?? 'Intern';

        $pdf = Pdf::loadView('certificates.internship', [
            'name' => $targetUser->name,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'category' => $category,
        ]);

        $fileName = 'certificates/' . $targetUser->id . '_' . time() . '_certificate.pdf';
        Storage::disk('public')->put($fileName, $pdf->output());

        $certificate = Certificate::create([
            'user_id' => $targetUser->id,
            'file_path' => 'storage/' . $fileName,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        // Add display fields
        $certificate->name = $targetUser->name;
        $certificate->email = $targetUser->email;
        $certificate->category = $category;

        return response()->json([
            'message' => 'Certificate generated successfully',
            'certificate' => $certificate,
        ]);
    }

    // ✅ Download the latest certificate by user ID
    public function downloadByUserId($userId)
    {
        $user = auth()->user();

        if ($user->id != $userId && $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $certificate = Certificate::where('user_id', $userId)->latest()->first();

        if (!$certificate) {
            return response()->json(['message' => 'Certificate not found'], 404);
        }

        $relativePath = str_replace('storage/', '', $certificate->file_path);

        if (!Storage::disk('public')->exists($relativePath)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return Storage::disk('public')->download($relativePath);
    }

    // ✅ Download by certificate ID
    public function downloadByCertificateId($certificateId)
    {
        $user = auth()->user();

        $certificate = Certificate::findOrFail($certificateId);

        if ($certificate->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $relativePath = str_replace('storage/', '', $certificate->file_path);

        if (!Storage::disk('public')->exists($relativePath)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return Storage::disk('public')->download($relativePath);
    }

    // ✅ Authenticated user's certificates
    public function userCertificates(Request $request)
    {
        $user = $request->user();

        $certificates = Certificate::with('user')
            ->where('user_id', $user->id)
            ->get();

        foreach ($certificates as $cert) {
            $cert->name = $cert->user->name ?? 'N/A';
            $cert->email = $cert->user->email ?? 'N/A';

            $application = InternshipApplication::where('user_id', $cert->user_id)
                ->where('status', 'completed')
                ->whereDate('start_date', '<=', $cert->end_date)
                ->whereDate('end_date', '>=', $cert->start_date)
                ->first();

            $cert->category = $application ? $application->category : 'Intern';
        }

        return response()->json($certificates);
    }
}

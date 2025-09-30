<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\InterviewController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\InternshipApplicationController;
use App\Http\Controllers\AdminInternshipController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\LangTestController;
use App\Http\Controllers\ContactMessageController;
use App\Http\Controllers\AssessmentController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', function (Request $request) {
    $request->validate(['email' => 'required|email']);
    $status = Password::sendResetLink(
        $request->only('email')
    );

    return $status === Password::RESET_LINK_SENT
        ? response()->json(['message' => 'Reset link sent to your email.'])
        : response()->json(['message' => 'Unable to send reset link.'], 500);
});

Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {
    $request->fulfill();
    return response()->json(['message' => 'Email verified!']);
})->middleware(['auth:sanctum', 'signed'])->name('verification.verify');

Route::post('/email/verification-notification', function (Request $request) {
    if ($request->user()->hasVerifiedEmail()) {
        return response()->json(['message' => 'Email already verified.']);
    }

    $request->user()->sendEmailVerificationNotification();
    return response()->json(['message' => 'Verification link sent!']);
})->middleware(['auth:sanctum', 'throttle:6,1']);
Route::post('/apply', [InternshipApplicationController::class, 'apply']);
Route::put('/applications/update/{id}', [InternshipApplicationController::class, 'update']);
Route::post('/contact', [ContactMessageController::class, 'store']);




Route::middleware('auth:sanctum')->group(function () {
// In routes/api.php inside auth:sanctum middleware group
Route::get('/applications/my', [InternshipApplicationController::class, 'myApplication']);



Route::post('/certificates/generate/{applicationId}', [CertificateController::class, 'generate']);
Route::get('/certificates/user/{userId}/download', [CertificateController::class, 'downloadByUserId']);
Route::get('/certificates/{certificateId}/download', [CertificateController::class, 'downloadByCertificateId']);
Route::get('/certificates/my', [CertificateController::class, 'userCertificates']);
Route::get('/user', fn(Request $request) => $request->user());
Route::middleware('setlocale')->get('/welcome', [LangTestController::class, 'welcomeMessage']);
Route::post('/user/assessments/{assessmentId}/submit', [AssessmentController::class, 'submit']);
Route::get('/user/applications/{applicationId}/assessment', [AssessmentController::class, 'show']);
Route::post('/logout', [AuthController::class, 'logout']);
Route::post('/notifications/read/{id}', function ($id) {
    auth()->user()->notifications()->where('id', $id)->first()?->markAsRead();
    return response()->json(['message' => 'Marked as read']);
});

});



Route::middleware(['auth:sanctum', 'is_admin'])->group(function () {

Route::get('/admin/all-notifications', function (Request $request) {
    $user = $request->user();
    return [
        'user' => $user->name,
        'notifications' => $user->notifications
    ];
});
   

    Route::get('/admin/contacts', [ContactMessageController::class, 'index']);
    Route::get('/admin/contacts/{id}', [ContactMessageController::class, 'show']);
    Route::put('/admin/contacts/{id}', [ContactMessageController::class, 'update']);
    Route::delete('/admin/contacts/{id}', [ContactMessageController::class, 'destroy']);
    Route::get('/admin/applications', [AdminInternshipController::class, 'applications']);
   Route::post('/admin/application/{id}/status', [AdminInternshipController::class, 'updateStatus']);
   Route::delete('/applications/{id}', [InternshipApplicationController::class, 'destroy']);
   Route::get('/admin/applications', [AdminInternshipController::class, 'applications']);
   Route::post('/admin/applications/{applicationId}/assessments', [AssessmentController::class, 'store']);
   
   Route::get('/admin/assessments/{id}/submissions', [AssessmentController::class, 'viewSubmissions']);

});


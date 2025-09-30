<?php
namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class NewApplicationSubmitted extends Notification
{
    public function index()
{
    $notifications = Notification::where('type', 'App\\Notifications\\NewApplicationSubmitted')
        ->orderBy('created_at', 'desc')
        ->get();

    return response()->json([
        'notifications' => $notifications,
    ]);
}

    use Queueable;

    public function __construct(
        public string $applicantName,
        public ?string $applicantEmail = null  // Add email as optional
    ) {}

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
         $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
        return (new MailMessage)
            ->subject('New Internship Application Submitted')
            ->line("A new application has been submitted by {$this->applicantName}.")
            ->salutation('Best regards, Ewnet Communication PLC')
            ->action('View Applications',  "{$frontendUrl}/dashboard/interviews");
    }

    public function toArray($notifiable)
    {
        return [
            'message' => "New application submitted by {$this->applicantName}",
            'username' => $this->applicantName,
            'email' => $this->applicantEmail,
        ];
    }
}

<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class ApplicationStatusChanged extends Notification
{
    use Queueable;

    protected $status;

    public function __construct($status)
    {
        $this->status = $status;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        $frontendUrl = config('app.frontend_url', 'http://localhost:3000');

        if (strtolower($this->status) === 'accepted') {
            return (new MailMessage)
                ->greeting("Hello {$notifiable->name},")
                ->line("🎉 Congratulations! We are pleased to accept you for the internship program with us.")
                ->action('Login to view your application', "{$frontendUrl}/login")
                ->salutation('Best regards, Ewnet Communication PLC');
        }

        // Default message for other statuses
        return (new MailMessage)
            ->greeting("Hello {$notifiable->name},")
            ->line("Your internship application status has been updated to: **{$this->status}**.")
            ->line("You can log in to your dashboard to view more details.")
            ->action('Login to view your application', "{$frontendUrl}/login")
            ->salutation('Thank you, Ewnet Communication PLC');
    }

    public function toArray($notifiable)
    {
        return [
            'message' => "Your internship application status changed to: {$this->status}",
            'status' => $this->status,
        ];
    }
}

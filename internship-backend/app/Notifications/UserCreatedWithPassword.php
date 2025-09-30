<?php
namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class UserCreatedWithPassword extends Notification
{
    use Queueable;

    protected $password;

    public function __construct($password)
    {
        $this->password = $password;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
         $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
        return (new MailMessage)
            ->subject('Your Internship Application Account')
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line('Thank you for applying for an internship.')
            ->line('We’ve created an account for you.')
            ->line('**Email**: ' . $notifiable->email)
            ->line('**Password**: ' . $this->password)
            ->salutation('Best regards, Ewnet Communication PLC')
            ->action('Login to view your application',  "{$frontendUrl}/login");
            //->line('You can change your password after logging in.');
    }
}

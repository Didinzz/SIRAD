<?php

namespace App\Jobs;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\View;

class SendResetPasswordJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected User $user;
    protected string $token;

    public function __construct(User $user, string $token)
    {
        $this->user = $user;
        $this->token = $token;
    }

    public function handle(): void
    {
        $apikey = config('services.brevo.key');
        $senderEmail = config('services.brevo.sender_email'); // Pastikan ini ada di config
        $appName = config('app.name');

        // 1. Generate URL Reset Password (sesuai standar Laravel Breeze)
        // Format: domain.com/reset-password/{token}?email={email}
        $url = url(route('password.reset', [
            'token' => $this->token,
            'email' => $this->user->email,
        ], false));

        // 2. Render HTML Email
        $htmlContent = View::make('emails.reset-password', [
            'name' => $this->user->name,
            'url' => $url
        ])->render();

        // 3. Kirim via Brevo API
        try {
            $response = Http::withHeaders([
                'api-key' => $apikey,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json',
            ])->post('https://api.brevo.com/v3/smtp/email', [
                        'sender' => ['name' => $appName, 'email' => $senderEmail],
                        'to' => [['email' => $this->user->email, 'name' => $this->user->name]],
                        'subject' => 'Permintaan Reset Password - ' . $appName,
                        'htmlContent' => $htmlContent
                    ]);

            if (!$response->successful()) {
                Log::error('Gagal kirim reset password via Brevo: ' . $response->body());
                // Opsional: throw exception agar job di-retry
                throw new \Exception('Brevo API Error');
            }

            Log::info("Email reset password terkirim ke {$this->user->email}");

        } catch (\Throwable $e) {
            Log::error('Exception reset password: ' . $e->getMessage());
        }
    }
}
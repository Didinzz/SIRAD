<?php

namespace App\Services;

use App\Models\Rapat;
use App\Models\User;
use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use App\Models\NotificationLog;
use Illuminate\Support\Facades\Mail;
use App\Mail\RapatInvitation;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    public function sendRapatNotifications(Rapat $rapat, User $sender)
    {
        $recipients = $this->collectRecipients($rapat);

        $results = [
            'email' => ['success' => [], 'failed' => []],
            'whatsapp' => ['success' => [], 'failed' => []]
        ];

        // Kirim Email
        $results['email'] = $this->sendEmailNotifications($recipients['emails'], $rapat);

        // Kirim WhatsApp
        $results['whatsapp'] = $this->sendWhatsAppNotifications($recipients['whatsapp'], $rapat);

        return $this->createNotificationLog($rapat, $sender, $recipients, $results);
    }

    private function collectRecipients(Rapat $rapat)
    {
        $emails = [];
        $whatsapp = [];

        // Collect dari peserta groups
        foreach ($rapat->peserta_groups as $group) {
            // Anggota Dewan
            if (isset($group['anggota_ids']) && is_array($group['anggota_ids'])) {
                $anggota = AnggotaDewan::whereIn('id', $group['anggota_ids'])->get();
                foreach ($anggota as $a) {
                    if ($a->email) {
                        $emails[$a->email] = ['name' => $a->nama, 'type' => 'anggota'];
                    }
                    if ($a->no_telepon) { // Sesuaikan dengan nama kolom telepon di database
                        $whatsapp[] = $this->formatPhoneNumber($a->no_telepon);
                    }
                }
            }

            // Mitra Eksternal
            if (isset($group['mitra_ids']) && is_array($group['mitra_ids'])) {
                $mitra = MitraEksternal::whereIn('id', $group['mitra_ids'])->get();
                foreach ($mitra as $m) {
                    if ($m->email) {
                        $emails[$m->email] = ['name' => $m->nama_mitra, 'type' => 'mitra'];
                    }
                    if ($m->no_telepon) { // Sesuaikan dengan nama kolom telepon di database
                        $whatsapp[] = $this->formatPhoneNumber($m->no_telepon);
                    }
                }
            }
        }

        // Notulis
        if ($rapat->notulis && $rapat->notulis->email) {
            $emails[$rapat->notulis->email] = [
                'name' => $rapat->notulis->name,
                'type' => 'notulis'
            ];

            if ($rapat->notulis->phone) { // Sesuaikan dengan nama kolom telepon di database user
                $whatsapp[] = $this->formatPhoneNumber($rapat->notulis->phone);
            }
        }

        return [
            'emails' => $emails,
            'whatsapp' => array_unique(array_filter($whatsapp))
        ];
    }

    private function sendEmailNotifications($emails, Rapat $rapat)
    {
        $results = ['success' => [], 'failed' => []];

        foreach ($emails as $email => $data) {
            try {
                Mail::to($email)->send(new RapatInvitation($rapat, $data['name']));
                $results['success'][] = $email;
                Log::info("Email berhasil dikirim ke: {$email}");
            } catch (\Exception $e) {
                $results['failed'][] = [
                    'email' => $email,
                    'error' => $e->getMessage()
                ];
                Log::error("Gagal mengirim email ke {$email}: " . $e->getMessage());
            }
        }

        return $results;
    }

    private function sendWhatsAppNotifications($phones, Rapat $rapat)
    {
        $results = ['success' => [], 'failed' => []];

        foreach ($phones as $phone) {
            try {
                $message = $this->generateWhatsAppMessage($rapat);
                $sent = $this->sendViaFonteAPI($phone, $message);

                if ($sent) {
                    $results['success'][] = $phone;
                    Log::info("WhatsApp berhasil dikirim ke: {$phone}");
                } else {
                    $results['failed'][] = $phone;
                    Log::warning("WhatsApp gagal dikirim ke: {$phone}");
                }
            } catch (\Exception $e) {
                $results['failed'][] = $phone;
                Log::error("Error WhatsApp ke {$phone}: " . $e->getMessage());
            }
        }

        return $results;
    }

    private function sendViaFonteAPI($phone, $message)
    {
        $apiKey = config('services.fonte.api_key');
        $url = config('services.fonte.url', 'https://api.fonte.id/v1/messages');

        $data = [
            'api_key' => $apiKey,
            'number' => $phone,
            'message' => $message,
            'type' => 'text'
        ];

        $client = new \GuzzleHttp\Client();

        try {
            $response = $client->post($url, [
                'headers' => [
                    'Content-Type' => 'application/json',
                ],
                'json' => $data,
                'timeout' => 30
            ]);

            $responseData = json_decode($response->getBody(), true);

            // Sesuaikan dengan response format Fonte API
            return isset($responseData['status']) && $responseData['status'] === 'sent';

        } catch (\Exception $e) {
            Log::error("Fonte API Error: " . $e->getMessage());
            return false;
        }
    }

    private function generateWhatsAppMessage(Rapat $rapat)
    {
        $startDate = $rapat->start_at->translatedFormat('l, d F Y');
        $startTime = $rapat->start_at->format('H:i');
        $endTime = $rapat->end_at ? $rapat->end_at->format('H:i') : 'Selesai';

        return "📋 *UNDANGAN RAPAT*

*Judul:* {$rapat->title}
*Hari/Tanggal:* {$startDate}
*Waktu:* {$startTime} - {$endTime}
*Lokasi:* {$rapat->location}

Mohon kehadiran dan konfirmasi kehadiran Anda.

_Sistem Notifikasi ESI RAD_";
    }

    private function formatPhoneNumber($phone)
    {
        // Format nomor untuk WhatsApp (62xxxxxxxxxxx)
        $phone = preg_replace('/[^0-9]/', '', $phone);

        // Jika diawali 0, ganti dengan 62
        if (substr($phone, 0, 1) === '0') {
            $phone = '62' . substr($phone, 1);
        }

        // Jika diawali 62, biarkan saja
        if (substr($phone, 0, 2) !== '62') {
            $phone = '62' . $phone;
        }

        return $phone;
    }

    private function createNotificationLog($rapat, $sender, $recipients, $results)
    {
        $totalEmailRecipients = count($recipients['emails']);
        $totalWhatsAppRecipients = count($recipients['whatsapp']);
        $totalRecipients = $totalEmailRecipients + $totalWhatsAppRecipients;

        $successEmail = count($results['email']['success']);
        $successWhatsApp = count($results['whatsapp']['success']);
        $successCount = $successEmail + $successWhatsApp;

        $notes = "Email: {$successEmail}/{$totalEmailRecipients} sukses. WhatsApp: {$successWhatsApp}/{$totalWhatsAppRecipients} sukses.";

        return NotificationLog::create([
            'rapat_id' => $rapat->id,
            'type' => 'both',
            'recipients' => $recipients,
            'total_recipients' => $totalRecipients,
            'success_count' => $successCount,
            'failed_count' => $totalRecipients - $successCount,
            'sent_at' => now(),
            'sent_by' => $sender->id,
            'notes' => $notes
        ]);
    }
}
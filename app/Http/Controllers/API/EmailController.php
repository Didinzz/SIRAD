<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Http;
use Illuminate\Http\Request;

class EmailController extends Controller
{
    public function sendUndanganEmail()
    {
        $apikey = config(app(env('BREVO_API_KEY')));

        $response = Http::withHeaders([
            'api-key' => $apikey,
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ])->post('https://api.brevo.com/v3/smtp/email', [
                    'sender' => [
                        'name' => 'DPRD Gorontalo',
                        'email' => 'didinzakaria123@gmail.com',
                    ],
                    'to' => [
                        ['email' => 'didinzakarai123@gmail.com',]
                    ],
                    'subject' => 'Undangan Rapat',
                    'htmlContent' => '<html><body><h1>Anda diundang untuk rapat</h1><p>Detail rapat ada di lampiran.</p></body></html>'
                ]);
    }
}

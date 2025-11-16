<?php

namespace App\Jobs;

// Model
use App\Models\Rapat;
use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use App\Models\User;
use App\Models\NotificationLog;

// Antrian & Bus
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

// Facades & Helpers
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\View;
use Throwable;
use Illuminate\Support\Facades\Log;

class SendRapatNotifications implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected Rapat $rapat;
    protected User $pengirim;
    protected string $tipeNotifikasi;
    protected ?NotificationLog $log = null;

    /**
     * Create a new job instance.
     */
    public function __construct(Rapat $rapat, User $pengirim, string $tipeNotifikasi = 'all')
    {
        $this->rapat = $rapat;
        $this->pengirim = $pengirim;
        $this->tipeNotifikasi = $tipeNotifikasi;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // 1. Muat relasi & Tentukan penerima
        $this->rapat->load(['akdDiundang', 'anggotaDiundang', 'mitraDiundang', 'notulis']);
        $penerima = $this->getPenerima();
        $totalRecipients = $penerima['anggota']->count() + $penerima['mitra']->count() + ($penerima['notulis'] ? 1 : 0);

        // 2. Ambil Kunci API dan Pengirim (sesuai permintaan Anda)
        $apikeyBrevo = config('services.brevo.key');
        $tokenFonte = config('services.fonte.key');
        $sender = ['name' => config('app.name'), 'email' => config('services.brevo.sender_email')];

        // 3. Buat Log Awal
        $this->log = NotificationLog::create([
            'rapat_id' => $this->rapat->id,
            'type' => $this->tipeNotifikasi,
            'recipients' => [
                'anggota_dewan' => $penerima['anggota']->pluck('id'),
                'mitra' => $penerima['mitra']->pluck('id'),
                'notulis_id' => $penerima['notulis']?->id,
            ],
            'total_recipients' => $totalRecipients,
            'sent_at' => now(),
            'sent_by' => $this->pengirim->id,
            'notes' => 'Proses pengiriman dimulai...'
        ]);

        // 4. Cek API Key
        if (!$apikeyBrevo || !$tokenFonte || !$sender['email']) {
            throw new \Exception('Konfigurasi BREVO_API_KEY, FONTE_TOKEN, atau MAIL_FROM_ADDRESS tidak diatur.');
        }

        $successCount = 0;
        $failedCount = 0;
        $filesToClean = []; // Menyimpan PDF sementara (Anggota & Notulis)
        $daftarNamaMitra = $penerima['mitra']->pluck('nama_mitra');

        try {
            // --- 5. Kirim ke Anggota Dewan (Email + WA Teks) ---
            if (in_array($this->tipeNotifikasi, ['all', 'participants'])) {
                foreach ($penerima['anggota'] as $anggota) {
                    $file = null;
                    try {
                        $file = $this->generatePublicPdf('anggota', $anggota);
                        $filesToClean[] = $file['local_path']; // Catat untuk dihapus

                        // Kirim Email via Brevo (dengan PDF)
                        $this->sendToBrevo($apikeyBrevo, [
                            'sender' => $sender,
                            'to' => [['email' => $anggota->email, 'name' => $anggota->nama]],
                            'subject' => 'Undangan Rapat: ' . $this->rapat->title,
                            'htmlContent' => $this->generateHtmlContent('anggota', $anggota),
                            'attachment' => [['content' => $file['base64'], 'name' => 'Undangan.pdf']]
                        ]);

                        // Kirim WA via Fonte (Hanya Teks "Cek Email")
                        $pesanWA = $this->generateTextContent('anggota', $anggota);
                        $this->sendToFonte($tokenFonte, $anggota->kontak, $pesanWA, null); // Kirim tanpa URL

                        $successCount++;
                    } catch (Throwable $e) {
                        Log::error("Gagal kirim notif Anggota {$anggota->id}: " . $e->getMessage());
                        $failedCount++;
                    }
                }
            }

            // --- 6. Kirim ke Mitra (Hanya WA Teks + Lampiran URL) ---
            if (in_array($this->tipeNotifikasi, ['all', 'participants']) && $penerima['mitra']->count() > 0) {
                $fileMitra = null;
                try {
                    // Generate 1 PDF publik untuk SEMUA mitra
                    $fileMitra = $this->generatePublicPdf('mitra', $penerima['mitra']->first(), $daftarNamaMitra);
                    // PENTING: JANGAN tambahkan $fileMitra['local_path'] ke $filesToClean

                    // Buat 1 pesan WA generik (dengan fallback URL)
                    $pesanWA = $this->generateTextContent('mitra', null, $daftarNamaMitra, $fileMitra['url']);

                    foreach ($penerima['mitra'] as $mitra) {
                        try {
                            // Kirim WA via Fonte (Teks + URL Lampiran)
                            $this->sendToFonte($tokenFonte, $mitra->kontak, $pesanWA, $fileMitra['url']);
                            $successCount++;
                        } catch (Throwable $e) {
                            Log::error("Gagal kirim notif Mitra {$mitra->id}: " . $e->getMessage());
                            $failedCount++;
                        }
                    }
                } catch (Throwable $e) {
                    Log::error("Gagal generate PDF Mitra: " . $e->getMessage());
                    $failedCount += $penerima['mitra']->count();
                }
            }

            // --- 7. Kirim ke Notulis (Email + WA Teks) ---
            if (in_array($this->tipeNotifikasi, ['all', 'notulis']) && $penerima['notulis']) {
                $notulis = $penerima['notulis'];
                $file = null;
                try {
                    $file = $this->generatePublicPdf('notulis', $notulis);
                    $filesToClean[] = $file['local_path']; // Catat untuk dihapus

                    // Kirim Email
                    $this->sendToBrevo($apikeyBrevo, [
                        'sender' => $sender,
                        'to' => [['email' => $notulis->email, 'name' => $notulis->name]],
                        'subject' => 'Penugasan Notulensi: ' . $this->rapat->title,
                        'htmlContent' => $this->generateHtmlContent('notulis', $notulis),
                        'attachment' => [['content' => $file['base64'], 'name' => 'Tugas-Notulensi.pdf']]
                    ]);

                    // Kirim WA
                    $pesanWA = $this->generateTextContent('notulis', $notulis);
                    $this->sendToFonte($tokenFonte, $notulis->phone, $pesanWA, null); // Kirim tanpa URL

                    $successCount++;
                } catch (Throwable $e) {
                    Log::error("Gagal kirim notif Notulis {$notulis->id}: " . $e->getMessage());
                    $failedCount++;
                }
            }

            // 8. Update Log Selesai
            $this->log->update([
                'success_count' => $successCount,
                'failed_count' => $failedCount,
                'notes' => 'Pengiriman selesai.'
            ]);

        } catch (Throwable $e) {
            throw $e; // Lempar agar method failed() menangani
        } finally {
            // --- 9. HAPUS PDF SEMENTARA (HANYA Anggota & Notulis) ---
            Storage::disk('public')->delete(array_unique($filesToClean));
            Log::info("Job [{$this->log->id}]: Membersihkan " . count($filesToClean) . " file PDF sementara.");
        }
    }

    /**
     * Handle kegagalan total job
     */
    public function failed(Throwable $exception): void
    {
        Log::critical('JOB FAILED: SendRapatNotifications', ['rapat_id' => $this->rapat->id, 'error' => $exception->getMessage()]);
        if ($this->log) {
            $this->log->update([
                'notes' => 'Job Gagal Total: ' . $exception->getMessage(),
                'failed_count' => $this->log->total_recipients
            ]);
        }
    }

    /* =========================================================================
     * HELPER METHODS
     * =========================================================================
     */

    /**
     * Mengambil daftar unik penerima
     */
    private function getPenerima(): array
    {
        $anggotaPerorangan = $this->rapat->anggotaDiundang;
        $anggotaFromAkd = AnggotaDewan::whereIn('alat_kelengkapan_dewan_id', $this->rapat->akdDiundang->pluck('id'))->get();
        $allAnggota = $anggotaPerorangan->merge($anggotaFromAkd)->unique('id');

        $mitraPerorangan = $this->rapat->mitraDiundang;
        $mitraFromAkd = MitraEksternal::whereIn('alat_kelengkapan_dewan_id', $this->rapat->akdDiundang->pluck('id'))->get();
        $allMitra = $mitraPerorangan->merge($mitraFromAkd)->unique('id');

        return [
            'anggota' => $allAnggota,
            'mitra' => $allMitra,
            'notulis' => $this->rapat->notulis,
        ];
    }

    /**
     * Generate PDF, simpan ke 'public', dan return (path, url, base64)
     */
    private function generatePublicPdf(string $tipe, Model $penerima, Collection $dataTambahan = null): array
    {
        $rapat = $this->rapat;
        $data = ['rapat' => $rapat, 'tipePenerima' => $tipe];

        // Tentukan nama file
        $fileName = '';
        if ($tipe === 'mitra') {
            // Generik dan stabil untuk semua mitra di rapat ini
            $fileName = "undangan-mitra-{$rapat->id}.pdf";
        } else {
            // Unik untuk setiap anggota/notulis agar tidak tertimpa
            $fileName = "undangan-{$tipe}-" . Str::uuid() . ".pdf";
        }

        $localPath = 'undangan/' . $fileName; // Path relatif di 'storage/app/public/undangan'

        // Tentukan view PDF dan data kustom
        if ($tipe === 'anggota') {
            $view = 'pdf.undangan-anggota';
            $data['penerimaNama'] = $penerima->nama;
        } elseif ($tipe === 'mitra') {
            $view = 'pdf.undangan-mitra';
            $data['penerimaNama'] = "WALIKOTA GORONTALO"; // (Sesuai template Anda)
            $data['daftarMitraLain'] = $dataTambahan;
        } else { // 'notulis'
            $view = 'pdf.tugas-notulis';
            $data['penerimaNama'] = $penerima->name;
            $data['notulis'] = $penerima;
        }

        $pdf = Pdf::loadView($view, $data);
        $pdfOutput = $pdf->output();

        // Simpan ke disk 'public'
        Storage::disk('public')->put($localPath, $pdfOutput);

        return [
            'local_path' => $localPath, // Untuk dihapus nanti
            'url' => Storage::disk('public')->url($localPath), // URL untuk Fonnte
            'base64' => base64_encode($pdfOutput) // Base64 untuk Brevo
        ];
    }

    /**
     * Generate body email HTML
     */
    private function generateHtmlContent(string $tipe, Model $penerima): string
    {
        $data = ['rapat' => $this->rapat, 'tipePenerima' => $tipe];

        if ($tipe === 'anggota') {
            $view = 'pdf.undangan-anggota';
            $data['penerimaNama'] = $penerima->nama;
        } else { // 'notulis'
            $view = 'pdf.tugas-notulis';
            $data['penerimaNama'] = $penerima->name;
            $data['notulis'] = $penerima;
        }
        return View::make($view, $data)->render();
    }

    /**
     * Generate body teks WA
     */
    private function generateTextContent(string $tipe, ?Model $penerima, Collection $dataTambahan = null, string $publicUrl = null): string
    {
        $rapat = $this->rapat;
        $waktu = $rapat->start_at->translatedFormat('l, d F Y, *H:i*');
        $namaPenerima = "Tamu Undangan"; // Default

        if ($penerima) {
            $namaPenerima = ($tipe === 'mitra') ? $penerima->nama_mitra : $penerima->name;
        }

        $subjek = ($tipe === 'notulis') ? 'Penugasan Notulensi' : 'Undangan Rapat';

        $message = "*[{$subjek}]* 🔔\n\n" .
            "Yth. *{$namaPenerima}*,\n\n" .
            "Dengan hormat, mengharap kehadiran Bapak/Ibu pada:\n\n" .
            "*Acara:*\n" .
            "{$rapat->title}\n\n" .
            "*Hari/Tanggal:*\n" .
            "{$waktu} WITA\n\n" .
            "*Tempat:*\n" .
            "{$rapat->location}\n\n";

        if ($tipe === 'mitra') {
            // Mitra: Beri pesan bahwa PDF terlampir DAN link fallback
            $message .= "Undangan resmi (PDF) terlampir.\n\n" .
                "Jika lampiran tidak muncul, silakan unduh di:\n" .
                $publicUrl . "\n\n";

            if ($dataTambahan && $dataTambahan->count() > 0) {
                $message .= "*Turut Mengundang:*\n";
                foreach ($dataTambahan as $namaMitra) {
                    $message .= "- {$namaMitra}\n";
                }
                $message .= "\n";
            }
        } else {
            // Anggota & Notulis: Suruh cek email
            $message .= "Undangan resmi (PDF) telah kami kirimkan ke email Anda ({$penerima->email}).\n\n";
        }

        $message .= "Demikian disampaikan. Terima kasih.\n" .
            "*E-Sirad*";

        return $message;
    }

    /**
     * Helper: Mengirim ke Brevo API
     */
    private function sendToBrevo(string $apikey, array $payload)
    {
        $response = Http::withHeaders([
            'api-key' => $apikey,
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ])->post('https://api.brevo.com/v3/smtp/email', $payload);

        if (!$response->created()) {
            Log::warning('Brevo API Error', ['response_body' => $response->body()]);
            throw new \Exception('Brevo API Error: ' . $response->body());
        }
        Log::info('Email sent successfully via Brevo.', ['messageId' => $response->json('messageId')]);
    }

    /**
     * PERBAIKAN: Helper untuk mengirim ke Fonnte API (Teks + URL Opsional)
     */
    private function sendToFonte(string $token, string $nomor, string $pesan, ?string $fileUrl = null)
    {
        if (str_starts_with($nomor, '08')) {
            $nomor = '62' . substr($nomor, 1);
        }

        // Bangun payload dasar
        $payload = [
            'target' => $nomor,
            'message' => $pesan,
            'typing' => true,
            'delay' => '5', // (Sesuai contoh Anda)
        ];

        // Jika URL file ada, tambahkan ke payload
        if ($fileUrl) {
            $payload['url'] = $fileUrl;
            $payload['filename'] = 'Undangan-Rapat.pdf';
        }

        $response = Http::withHeaders([
            'Authorization' => $token,
        ])->post('https://api.fonnte.com/send', $payload);

        if (!$response->successful()) {
            Log::warning('Fonnte API Error', ['response_body' => $response->body()]);
            throw new \Exception('Fonnte API Error: ' . $response->body());
        }

        Log::info('WhatsApp sent successfully via Fonnte.', ['response' => $response->json()]);
    }
}
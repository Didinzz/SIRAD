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
use Illuminate\Support\Facades\Log;
use Throwable;

class SendRapatNotifications implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected Rapat $rapat;
    protected User $pengirim;
    protected string $tipeNotifikasi;
    protected ?NotificationLog $log = null;

    // [PENTING] Properti untuk menyimpan data penandatangan
    protected array $signerData;

    /**
     * Create a new job instance.
     */
    public function __construct(Rapat $rapat, User $pengirim, string $tipeNotifikasi = 'all', array $signerData = [])
    {
        $this->rapat = $rapat;
        $this->pengirim = $pengirim;
        $this->tipeNotifikasi = $tipeNotifikasi;

        // Simpan data signer. Jika kosong, default ke 'ketua'
        // Ini memastikan data dari Controller tersimpan di Job
        $this->signerData = empty($signerData) ? ['type' => 'ketua'] : $signerData;
    }

    public function handle(): void
    {
        // 1. Persiapan Data
        $this->rapat->load(['akdDiundang', 'anggotaDiundang', 'mitraDiundang', 'notulis']);
        $penerima = $this->getPenerima();
        $totalRecipients = $penerima['anggota']->count() + $penerima['mitra']->count() + ($penerima['notulis'] ? 1 : 0);

        $apikeyBrevo = config('services.brevo.key');
        $tokenFonte = config('services.fonte.key');
        $sender = ['name' => config('app.name'), 'email' => config('services.brevo.sender_email')];

        $successCount = 0;
        $failedCount = 0;

        // Array penampung path file
        $filesToClean = [];

        $daftarNamaMitra = $penerima['mitra']->pluck('nama_mitra');

        // Log Awal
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
            'notes' => 'Memulai proses...'
        ]);

        try {
            // --- 5. ANGGOTA DEWAN (Hapus File) ---
            if (in_array($this->tipeNotifikasi, ['all', 'participants'])) {
                foreach ($penerima['anggota'] as $anggota) {
                    try {
                        $file = $this->generatePublicPdf('anggota', $anggota);

                        // [PERUBAHAN] Masukkan ke antrian hapus
                        $filesToClean[] = $file['local_path'];

                        $this->sendToBrevo($apikeyBrevo, [
                            'sender' => $sender,
                            'to' => [['email' => $anggota->email, 'name' => $anggota->nama]],
                            'subject' => 'Undangan Rapat: ' . $this->rapat->title,
                            'htmlContent' => $this->generateHtmlContent('anggota', $anggota),
                            'attachment' => [['content' => $file['base64'], 'name' => 'Undangan.pdf']]
                        ]);

                        $this->sendToFonte($tokenFonte, $anggota->kontak, $this->generateTextContent('anggota', $anggota), null);
                        $successCount++;
                    } catch (Throwable $e) {
                        Log::error("Gagal Anggota {$anggota->id}: " . $e->getMessage());
                        $failedCount++;
                    }
                }
            }

            // --- 6. MITRA (JANGAN HAPUS FILE) ---
            if (in_array($this->tipeNotifikasi, ['all', 'participants']) && $penerima['mitra']->count() > 0) {
                try {
                    $fileMitra = $this->generatePublicPdf('mitra', $penerima['mitra']->first(), $daftarNamaMitra);

                    // [PENTING] Jangan masukkan ke $filesToClean[] agar file Mitra TETAP ADA.
                    // $filesToClean[] = $fileMitra['local_path']; <--- INI SAYA KOMENTARI

                    $pesanWA = $this->generateTextContent('mitra', null, $daftarNamaMitra, $fileMitra['url']);

                    foreach ($penerima['mitra'] as $mitra) {
                        try {
                            $this->sendToFonte($tokenFonte, $mitra->kontak, $pesanWA, $fileMitra['url']);
                            $successCount++;
                        } catch (Throwable $e) {
                            Log::error("Gagal Mitra {$mitra->id}: " . $e->getMessage());
                            $failedCount++;
                        }
                    }
                } catch (Throwable $e) {
                    Log::error("Gagal PDF Mitra: " . $e->getMessage());
                    $failedCount += $penerima['mitra']->count();
                }
            }

            // --- 7. NOTULIS (Hapus File) ---
            if (in_array($this->tipeNotifikasi, ['all', 'notulis']) && $penerima['notulis']) {
                $notulis = $penerima['notulis'];
                try {
                    $fileNotulis = $this->generatePublicPdf('notulis', $notulis);

                    // [PERUBAHAN] Masukkan ke antrian hapus
                    $filesToClean[] = $fileNotulis['local_path'];

                    $this->sendToBrevo($apikeyBrevo, [
                        'sender' => $sender,
                        'to' => [['email' => $notulis->email, 'name' => $notulis->name]],
                        'subject' => 'Penugasan Notulensi: ' . $this->rapat->title,
                        'htmlContent' => $this->generateHtmlContent('notulis', $notulis),
                        'attachment' => [['content' => $fileNotulis['base64'], 'name' => 'Tugas-Notulensi.pdf']]
                    ]);

                    $this->sendToFonte($tokenFonte, $notulis->phone ?? $notulis->kontak, $this->generateTextContent('notulis', $notulis), null);
                    $successCount++;
                } catch (Throwable $e) {
                    Log::error("Gagal Notulis: " . $e->getMessage());
                    $failedCount++;
                }
            }

            $this->log->update([
                'success_count' => $successCount,
                'failed_count' => $failedCount,
                'notes' => 'Selesai.'
            ]);

        } catch (Throwable $e) {
            throw $e;
        } finally {
            // [PERUBAHAN BESAR] LOGIKA PENGHAPUSAN HARD DELETE
            if (!empty($filesToClean)) {
                // Hapus duplikat dulu
                $uniqueFiles = array_unique($filesToClean);

                Log::info('Memulai pembersihan file sementara...', $uniqueFiles);

                foreach ($uniqueFiles as $path) {
                    // Kita cari lokasi absolut file di server
                    // Asumsi file ada di storage/app/public/undangan/...
                    $fullPath = storage_path("app/public/{$path}");

                    if (file_exists($fullPath)) {
                        // Pakai fungsi unlink PHP Native (Lebih galak daripada Storage::delete)
                        unlink($fullPath);
                        Log::info("File dihapus: {$fullPath}");
                    } else {
                        // Jika tidak ketemu pakai full path, coba pakai Storage facade sebagai fallback
                        if (Storage::disk('public')->exists($path)) {
                            Storage::disk('public')->delete($path);
                            Log::info("File dihapus via Storage Facade: {$path}");
                        } else {
                            Log::warning("Gagal menghapus, file tidak ditemukan: {$path} atau {$fullPath}");
                        }
                    }
                }
            }
        }
    }

    public function failed(Throwable $exception): void
    {
        Log::critical('JOB FAILED', ['error' => $exception->getMessage()]);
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

    private function generatePublicPdf(string $tipe, Model $penerima, Collection $dataTambahan = null): array
    {
        $rapat = $this->rapat;

        // [PENTING] Kirim data signer ke View PDF
        $data = [
            'rapat' => $rapat,
            'tipePenerima' => $tipe,
            'signer_type' => $this->signerData['type']
        ];

        $fileName = '';
        if ($tipe === 'mitra') {
            $fileName = "undangan-mitra-{$rapat->id}.pdf";
        } else {
            $fileName = "undangan-{$tipe}-" . Str::uuid() . ".pdf";
        }

        $localPath = 'undangan/' . $fileName;

        if ($tipe === 'anggota') {
            $view = 'pdf.undangan-anggota';
            $data['penerimaNama'] = $penerima->nama;
        } elseif ($tipe === 'mitra') {
            $view = 'pdf.undangan-mitra';
            $data['penerimaNama'] = "WALIKOTA GORONTALO"; // Atau $penerima->nama_mitra
            $data['daftarMitraLain'] = $dataTambahan;
        } else {
            $view = 'pdf.tugas-notulis'; // Gunakan template notulis
            $data['penerimaNama'] = $penerima->name;
            $data['notulis'] = $penerima;
        }

        $pdf = Pdf::loadView($view, $data);
        $pdfOutput = $pdf->output();

        Storage::disk('public')->put($localPath, $pdfOutput);

        return [
            'local_path' => $localPath,
            'url' => Storage::disk('public')->url($localPath),
            'base64' => base64_encode($pdfOutput)
        ];
    }

    // [PERBAIKAN] Menambahkan kondisi untuk MITRA
    private function generateHtmlContent(string $tipe, Model $penerima): string
    {
        $data = [
            'rapat' => $this->rapat,
            'tipePenerima' => $tipe,
            'signer_type' => $this->signerData['type'] // Kirim data signer ke email HTML juga
        ];

        if ($tipe === 'anggota') {
            $view = 'pdf.undangan-anggota';
            $data['penerimaNama'] = $penerima->nama;
        } elseif ($tipe === 'mitra') {
            // [BARU] Kondisi Mitra ditambahkan
            $view = 'pdf.undangan-mitra';
            $data['penerimaNama'] = $penerima->nama_mitra; // Sesuaikan dengan kolom nama di tabel mitra
            $data['daftarMitraLain'] = [];
        } else {
            $view = 'pdf.tugas-notulis';
            $data['penerimaNama'] = $penerima->name;
            $data['notulis'] = $penerima;
        }
        return View::make($view, $data)->render();
    }

    private function generateTextContent(string $tipe, ?Model $penerima, Collection $dataTambahan = null, string $publicUrl = null): string
    {
        $rapat = $this->rapat;
        $waktu = $rapat->start_at->translatedFormat('l, d F Y, *H:i*');
        $namaPenerima = "Tamu Undangan";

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
            $message .= "Undangan resmi (PDF) telah kami kirimkan ke email Anda ({$penerima->email}).\n\n";
        }

        $message .= "Demikian disampaikan. Terima kasih.\n" .
            "*E-Sirad*";

        return $message;
    }

    private function sendToBrevo(string $apikey, array $payload)
    {
        $response = Http::withHeaders([
            'api-key' => $apikey,
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ])->post('https://api.brevo.com/v3/smtp/email', $payload);

        if (!$response->created()) {
            Log::warning('Brevo API Error', ['response_body' => $response->body()]);
        }
    }

    private function sendToFonte(string $token, string $nomor, string $pesan, ?string $fileUrl = null)
    {
        if (str_starts_with($nomor, '08')) {
            $nomor = '62' . substr($nomor, 1);
        }

        $payload = [
            'target' => $nomor,
            'message' => $pesan,
            'typing' => true,
            'delay' => '5',
        ];

        if ($fileUrl) {
            $payload['url'] = $fileUrl;
            $payload['filename'] = 'Undangan-Rapat.pdf';
        }

        $response = Http::withHeaders([
            'Authorization' => $token,
        ])->post('https://api.fonnte.com/send', $payload);

        if (!$response->successful()) {
            Log::warning('Fonnte API Error', ['response_body' => $response->body()]);
        }
    }
}
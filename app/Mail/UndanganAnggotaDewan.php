<?php
namespace App\Mail;

use App\Models\Rapat;
use App\Models\AnggotaDewan;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Queue\SerializesModels;

class UndanganAnggotaDewan extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Rapat $rapat;
    public AnggotaDewan $anggota;
    public string $pdfPath;

    public function __construct(Rapat $rapat, AnggotaDewan $anggota, string $pdfPath)
    {
        $this->rapat = $rapat;
        $this->anggota = $anggota;
        $this->pdfPath = $pdfPath;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Undangan Rapat: ' . $this->rapat->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.undangan-anggota', // Buat file blade ini
            with: [
                'namaPenerima' => $this->anggota->nama,
                'namaRapat' => $this->rapat->title,
                'lokasi' => $this->rapat->location,
                'waktu' => $this->rapat->start_at->translatedFormat('l, d F Y \p\u\k\u\l H:i'),
            ],
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromPath($this->pdfPath)
                ->as('Undangan - ' . $this->rapat->title . '.pdf')
                ->withMime('application/pdf'),
        ];
    }
}
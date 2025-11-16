<?php

namespace App\Http\Controllers;

use App\Jobs\SendRapatNotifications;
use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use App\Models\PartisipanRapat;
use App\Models\Rapat;
use App\Models\NotificationLog;
use App\Services\NotificationService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class NotificationController extends Controller
{

    public function index(Request $request)
    {
        $query = Rapat::with([
            'notification_logs' => function ($q) {
                $q->latest()->limit(3);
            },
            'notulis',
            'anggotaDiundang.alatKelengkapanDewan',
            'mitraDiundang.alatKelengkapanDewan'
        ])
            ->withCount([
                'anggotaDiundang as jumlah_anggota',
                'mitraDiundang as jumlah_mitra'
            ]);

        // Apply filters
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                    ->orWhere('location', 'like', '%' . $request->search . '%');
            });
        }

        // Status filter based on notification logs
        if ($request->status === 'sent') {
            $query->whereHas('notification_logs');
        } elseif ($request->status === 'unsent') {
            $query->whereDoesntHave('notification_logs');
        }

        // Date filters
        if ($request->date === 'today') {
            $query->whereDate('start_at', today());
        } elseif ($request->date === 'week') {
            $query->whereBetween('start_at', [now()->startOfWeek(), now()->endOfWeek()]);
        } elseif ($request->date === 'month') {
            $query->whereMonth('start_at', now()->month);
        }

        $meetings = $query->whereIn('status', ['draft', 'terjadwal'])->orderBy('start_at', 'desc')
            ->paginate(9)
            ->withQueryString();

        // Transform data untuk frontend
        $meetings->getCollection()->transform(function ($rapat) {
            $totalPeserta = $rapat->jumlah_anggota + $rapat->jumlah_mitra + ($rapat->notulis_id ? 1 : 0);

            return [
                'id' => $rapat->id,
                'title' => $rapat->title,
                'description' => $rapat->description,
                'jenis' => $rapat->jenis,
                'status' => $rapat->status,
                'confidentiality' => $rapat->confidentiality,
                'start_at' => $rapat->start_at,
                'end_at' => $rapat->end_at,
                'location' => $rapat->location,
                'formatted_start_date' => $rapat->formattedStartDate,
                'formatted_time_range' => $rapat->formattedTimeRange,
                'notulis' => $rapat->notulis ? [
                    'id' => $rapat->notulis->id,
                    'name' => $rapat->notulis->name,
                    'email' => $rapat->notulis->email,
                ] : null,
                'jumlah_anggota' => $rapat->jumlah_anggota,
                'jumlah_mitra' => $rapat->jumlah_mitra,
                'total_peserta' => $totalPeserta,
                'jumlah_notulis' => $rapat->notulis_id ? 1 : 0,
                // detail undangan
                'nomor_surat_anggota' => $rapat->nomor_surat_anggota,
                'catatan_anggota' => $rapat->catatan_anggota,
                'nomor_surat_mitra' => $rapat->nomor_surat_mitra,
                
                'catatan_mitra' => $rapat->catatan_mitra,
                'notification_logs' => $rapat->notification_logs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'type' => $log->type,
                        'sent_at' => $log->sent_at,
                        'total_recipients' => $log->total_recipients,
                        'success_count' => $log->success_count,
                        'failed_count' => $log->failed_count,
                        'sent_by' => $log->sender ? [
                            'name' => $log->sender->name
                        ] : null
                    ];
                }),
                'partisipan_details' => $this->getPartisipanDetails($rapat)
            ];
        });

        return Inertia::render('Admin/Notifications/Index', [
            'meetings' => $meetings,
            'filters' => $request->only(['search', 'status', 'date', 'participant'])
        ]);
    }

    private function getPartisipanDetails(Rapat $rapat)
    {
        $partisipan = [
            'anggota_dewan' => [],
            'mitra_eksternal' => []
        ];

        // Process anggota dewan
        foreach ($rapat->anggotaDiundang as $anggota) {
            $partisipan['anggota_dewan'][] = [
                'id' => $anggota->id,
                'nama' => $anggota->nama,
                'email' => $anggota->email,
                'kontak' => $anggota->kontak,
                'posisi' => $anggota->posisi,
                'alat_kelengkapan_dewan' => $anggota->alatKelengkapanDewan->nama ?? 'N/A'
            ];
        }

        // Process mitra eksternal
        foreach ($rapat->mitraDiundang as $mitra) {
            $partisipan['mitra_eksternal'][] = [
                'id' => $mitra->id,
                'nama_mitra' => $mitra->nama_mitra,
                'kontak' => $mitra->kontak,
                'alat_kelengkapan_dewan' => $mitra->alatKelengkapanDewan->nama ?? 'N/A'
            ];
        }

        return $partisipan;
    }
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function send(Request $request, Rapat $rapat) // (Asumsi $rapat di-bind dari route)
    {
        // Otorisasi (pastikan user boleh mengirim)
        if (auth()->user()->role !== 'admin') {
            return back()->with('error', 'Hanya admin yang boleh mengirim notifikasi.');
        }

        $request->validate([
            'type' => ['required', Rule::in(['all', 'participants', 'notulis'])]
        ]);

        // Lempar tugas ke Antrian (Queue)
        SendRapatNotifications::dispatch(
            $rapat,
            auth()->user(),
            $request->input('type')
        );

        // Langsung kembalikan respons (CEPAT)
        return redirect()->back()
            ->with('success', 'Notifikasi sedang diproses dan akan dikirim di latar belakang.');
    }


    public function previewPdf(Rapat $rapat, string $tipe)
    {
        // Otorisasi (pastikan hanya admin)
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Akses ditolak');
        }

        $penerimaNama = "Contoh Penerima";
        $dataTambahan = null;
        $templateView = 'pdf.undangan-anggota'; // Default

        // Tentukan template dan data berdasarkan tipe
        if ($tipe === 'anggota') {
            $templateView = 'pdf.undangan-anggota';
            // Ambil anggota pertama sebagai contoh
            $anggota = $rapat->anggotaDiundang()->first() ?? $rapat->akdDiundang()->first()->anggotaDewan()->first();
            $penerimaNama = $anggota ? $anggota->nama : "Anggota Dewan Yth.";
        } elseif ($tipe === 'mitra') {
            $templateView = 'pdf.undangan-mitra';
            $mitra = $rapat->mitraDiundang()->first() ?? $rapat->akdDiundang()->first()->mitraEksternal()->first();
            $penerimaNama = $mitra ? $mitra->nama_mitra : "Mitra Yth.";
            // Ambil daftar semua mitra yang diundang untuk ditampilkan di PDF
            $dataTambahan = $this->getPenerima($rapat)['mitra']->pluck('nama_mitra');
        } elseif ($tipe === 'notulis') {
            $templateView = 'pdf.tugas-notulis';
            $penerimaNama = $rapat->notulis->name ?? "Notulis Yth.";
        }

        // Siapkan data untuk view
        $data = [
            'rapat' => $rapat,
            'penerimaNama' => $penerimaNama,
            'tipePenerima' => $tipe,
            'daftarMitraLain' => $dataTambahan,
            'notulis' => $rapat->notulis // (Khusus untuk PDF notulis)
        ];

        // Buat PDF dan kirim ke browser
        $pdf = Pdf::loadView($templateView, $data);

        // return $pdf->download('preview-undangan.pdf'); // Untuk download
        return $pdf->stream('preview-undangan.pdf'); // Untuk buka di tab baru
    }

    /**
     * Helper untuk mengambil penerima (Anda sudah punya ini di Job)
     * (Salin/Pindahkan helper getPenerima dari Job ke sini jika perlu)
     */
    private function getPenerima(Rapat $rapat): array
    {
        $anggotaPerorangan = $rapat->anggotaDiundang;
        $anggotaFromAkd = AnggotaDewan::whereIn('alat_kelengkapan_dewan_id', $rapat->akdDiundang->pluck('id'))->get();
        $allAnggota = $anggotaPerorangan->merge($anggotaFromAkd)->unique('id');

        $mitraPerorangan = $rapat->mitraDiundang;
        $mitraFromAkd = MitraEksternal::whereIn('alat_kelengkapan_dewan_id', $rapat->akdDiundang->pluck('id'))->get();
        $allMitra = $mitraPerorangan->merge($mitraFromAkd)->unique('id');

        return [
            'anggota' => $allAnggota,
            'mitra' => $allMitra,
            'notulis' => $rapat->notulis,
        ];
    }
}
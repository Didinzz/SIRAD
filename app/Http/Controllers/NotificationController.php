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
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class NotificationController extends Controller
{

    public function index(Request $request)
    {
        $query = Rapat::query()
            ->with([
                'notification_logs' => function ($q) {
                    $q->latest()->limit(3);
                },
                'notulis',
                'partisipanRapats.partisipan', // Load data detail peserta
                'jenisRapat'
            ])
            ->withCount([
                'partisipanRapats as jumlah_anggota' => function ($q) {
                    $q->where('partisipan_type', AnggotaDewan::class);
                },
                'partisipanRapats as jumlah_mitra' => function ($q) {
                    $q->where('partisipan_type', MitraEksternal::class);
                }
            ]);

        // --- FILTER PENCARIAN ---
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                    ->orWhere('location', 'like', '%' . $request->search . '%');
            });
        }

        // --- FILTER STATUS NOTIFIKASI ---
        if ($request->status === 'sent') {
            $query->whereHas('notification_logs');
        } elseif ($request->status === 'unsent') {
            $query->whereDoesntHave('notification_logs');
        }

        // --- FILTER TANGGAL ---
        if ($request->date === 'today') {
            $query->whereDate('start_at', today());
        } elseif ($request->date === 'week') {
            $query->whereBetween('start_at', [now()->startOfWeek(), now()->endOfWeek()]);
        } elseif ($request->date === 'month') {
            $query->whereMonth('start_at', now()->month);
        }

        if ($request->filled('participant') && $request->participant !== 'all') {
            $sqlTotal = '(jumlah_anggota + jumlah_mitra + IF(notulis_id IS NOT NULL, 1, 0))';

            if ($request->participant === 'small') {
                $query->havingRaw("$sqlTotal <= 10");
            } elseif ($request->participant === 'medium') {
                $query->havingRaw("$sqlTotal > 10 AND $sqlTotal <= 20");
            } elseif ($request->participant === 'large') {
                $query->havingRaw("$sqlTotal > 20");
            }
        }

        $meetings = $query->where('status', 'terjadwal')
            ->orderBy('start_at', 'desc')
            ->paginate(9)
            ->withQueryString();

        $meetings->getCollection()->transform(function ($rapat) {

            $jumlahAnggota = $rapat->jumlah_anggota;
            $jumlahMitra = $rapat->jumlah_mitra;
            $totalPeserta = $jumlahAnggota + $jumlahMitra + ($rapat->notulis_id ? 1 : 0);

            return [
                'id' => $rapat->id,
                'title' => $rapat->title,
                'description' => $rapat->description,
                'jenis' => $rapat->jenisRapat->nama ?? '-',
                'status' => $rapat->status,
                'confidentiality' => $rapat->confidentiality,
                'start_at' => $rapat->start_at,
                'end_at' => $rapat->end_at,
                'location' => $rapat->location,

                // Format Tanggal
                'formatted_start_date' => $rapat->start_at->isoFormat('D MMMM Y'),

                'notulis' => $rapat->notulis ? [
                    'id' => $rapat->notulis->id,
                    'name' => $rapat->notulis->name,
                    'email' => $rapat->notulis->email,
                ] : null,

                // Data Peserta
                'jumlah_anggota' => $jumlahAnggota,
                'jumlah_mitra' => $jumlahMitra,
                'jumlah_notulis' => $rapat->notulis_id ? 1 : 0,
                'total_peserta' => $totalPeserta,

                // Detail Undangan
                'nomor_surat_anggota' => $rapat->nomor_surat_anggota,
                'catatan_anggota' => $rapat->catatan_anggota,
                'nomor_surat_mitra' => $rapat->nomor_surat_mitra,
                'catatan_mitra' => $rapat->catatan_mitra,
                'signer_type' => $rapat->signer_type ?? 'ketua',

                // Logs
                'notification_logs' => $rapat->notification_logs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'type' => $log->type,
                        'sent_at' => $log->sent_at,
                        'total_recipients' => $log->total_recipients,
                        'success_count' => $log->success_count,
                        'failed_count' => $log->failed_count,
                        'sent_by' => $log->sender ? ['name' => $log->sender->name] : null
                    ];
                }),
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

    private const COOLDOWN_MINUTES = 60;

    public function send(Request $request, Rapat $rapat) // (Asumsi $rapat di-bind dari route)
    {
        // Otorisasi (pastikan user boleh mengirim)
        if (auth()->user()->role !== 'admin') {
            return back()->with('error', 'Hanya admin yang boleh mengirim notifikasi.');
        }

        $lastLog = NotificationLog::where('rapat_id', $rapat->id)
            ->latest('sent_at')
            ->first();

        if ($lastLog) {
            $lastSent = Carbon::parse($lastLog->sent_at);
            $nextAllowed = $lastSent->copy()->addMinutes(self::COOLDOWN_MINUTES);

            if (now()->lt($nextAllowed)) {
                $diff = $nextAllowed->diff(now());

                $pesanWaktu = $diff->format('%i menit %s detik');

                return back()->with('error', "Tidak dapat mengirim notifikasi sekarang. Silakan coba lagi dalam $pesanWaktu.");
            }
        }

        $request->validate([
            'type' => ['required', Rule::in(['all', 'participants', 'notulis'])],
            'signer_type' => ['required', Rule::in(['ketua', 'wakil_1', 'wakil_2'])],
        ]);

        $signerType = $request->input('signer_type') ?? $rapat->signer_type ?? 'ketua';

        // Lempar tugas ke Antrian (Queue)
        SendRapatNotifications::dispatch(
            $rapat,
            auth()->user(),
            $request->input('type'),
            ['type' => $signerType] // Bungkus dalam array agar rapi di Job
        );

        // Langsung kembalikan respons (CEPAT)
        return redirect()->back()
            ->with('success', 'Selamat! Pengiriman Notifikasi Berhasil.');
    }


    public function previewPdf(Request $request, Rapat $rapat, string $tipe)
    {
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Akses ditolak');
        }

        $penerimaNama = "Penerima";
        $dataTambahan = null;
        $templateView = 'pdf.undangan-mitra'; // Default view


        if ($tipe === 'anggota') {
            $templateView = 'pdf.undangan-anggota';


            $anggota = $rapat->partisipanRapats()
                ->where('partisipan_type', 'App\Models\AnggotaDewan')
                ->with('partisipan')
                ->first();

            $penerimaNama = $anggota ? $anggota->partisipan->nama : "Anggota Dewan Yth.";

        } elseif ($tipe === 'bukan_mitra') {
            $templateView = 'pdf.undangan-mitra';

            $mitra = $rapat->partisipanRapats()
                ->where('partisipan_type', 'App\Models\MitraEksternal')
                ->with('partisipan')
                ->first();

            $penerimaNama = $mitra ? $mitra->partisipan->nama_mitra : "Kepala Dinas / Mitra Terkait";

        } elseif ($tipe === 'notulis') {
            $templateView = 'pdf.tugas-notulis';

            $penerimaNama = $rapat->notulis ? $rapat->notulis->name : "Notulis Rapat";
        }

        $signerType = $request->query('signer_type', 'ketua');

        $data = [
            'rapat' => $rapat,
            'penerimaNama' => $penerimaNama,
            'tipePenerima' => $tipe,
            'daftarMitraLain' => $dataTambahan,
            'signer_type' => $signerType // Data Penandatangan untuk View
        ];

        $pdf = Pdf::loadView($templateView, $data);

        return $pdf->stream('preview-undangan-' . $tipe . '.pdf');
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
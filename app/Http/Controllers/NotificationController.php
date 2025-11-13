<?php

namespace App\Http\Controllers;

use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use App\Models\PartisipanRapat;
use App\Models\Rapat;
use App\Models\NotificationLog;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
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

    public function sendRapatNotification(Request $request, Rapat $rapat)
    {
        // Validasi bahwa rapat memiliki data yang diperlukan
        if (!$rapat->start_at || !$rapat->location) {
            return response()->json([
                'success' => false,
                'message' => 'Data rapat tidak lengkap. Pastikan waktu dan lokasi sudah diisi.'
            ], 422);
        }

        try {
            $log = $this->notificationService->sendRapatNotifications(
                $rapat,
                auth()->user()
            );

            return response()->json([
                'success' => true,
                'message' => 'Notifikasi berhasil dikirim',
                'data' => [
                    'total_recipients' => $log->total_recipients,
                    'success_count' => $log->success_count,
                    'failed_count' => $log->failed_count,
                    'sent_at' => $log->sent_at->format('d M Y H:i:s'),
                    'success_rate' => $log->success_rate . '%'
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error sending notifications: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal mengirim notifikasi: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getNotificationHistory(Rapat $rapat)
    {
        $logs = NotificationLog::where('rapat_id', $rapat->id)
            ->with('sender')
            ->orderBy('sent_at', 'desc')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'type' => $log->type,
                    'total_recipients' => $log->total_recipients,
                    'success_count' => $log->success_count,
                    'failed_count' => $log->failed_count,
                    'success_rate' => $log->success_rate . '%',
                    'sent_at' => $log->sent_at->format('d M Y H:i'),
                    'sent_by' => $log->sender->name,
                    'notes' => $log->notes
                ];
            });

        return response()->json([
            'data' => $logs
        ]);
    }
}
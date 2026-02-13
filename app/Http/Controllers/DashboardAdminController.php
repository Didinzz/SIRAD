<?php

namespace App\Http\Controllers;

use App\Models\Rapat;
use App\Models\User;
use App\Models\AlatKelengkapanDewan;
use App\Models\NotificationLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $user = auth()->user();
        $now = now();

        // Get filters from request
        $filters = [
            'period' => $request->input('period', 'month'),
            'status' => $request->input('status', 'all'),
        ];

        // 1. STATS CARDS dengan Comparison
        $stats = $this->getDashboardStats($filters, $now);

        // 2. RAPAT BUTUH TINDAKAN
        $rapatButuhTindakan = $this->getRapatButuhTindakan($now, $filters);

        // 3. AGENDA AKAN DATANG
        $agendaAkanDatang = $this->getAgendaAkanDatang($now, $filters);

        // 4. CHART AKD
        $chartAkd = $this->getChartAkd($filters);

        // 5. DISTRIBUSI STATUS RAPAT
        $statusDistribution = $this->getStatusDistribution($filters);

        // 6. MONTHLY TREND
        $monthlyTrend = $this->getMonthlyTrend($now, $filters);

        // 7. AKTIVITAS TERBARU
        $aktivitasTerbaru = $this->getAktivitasTerbaru();

        return Inertia::render('Admin/Dashboard/Index', [
            'stats' => $stats,
            'rapatButuhTindakan' => $rapatButuhTindakan,
            'agendaAkanDatang' => $agendaAkanDatang,
            'chartAkd' => $chartAkd,
            'aktivitasTerbaru' => $aktivitasTerbaru,
            'statusDistribution' => $statusDistribution,
            'monthlyTrend' => $monthlyTrend,
            'filters' => $filters,
        ]);
    }

    private function applyPeriodFilter($query, $period)
    {
        $now = now();

        return match ($period) {
            'today' => $query->whereDate('start_at', $now->toDateString()),
            'week' => $query->whereBetween('start_at', [
                $now->startOfWeek()->toDateTimeString(),
                $now->endOfWeek()->toDateTimeString()
            ]),
            'month' => $query->whereMonth('start_at', $now->month)
                ->whereYear('start_at', $now->year),
            'year' => $query->whereYear('start_at', $now->year),
            'all' => $query,
            default => $query->whereMonth('start_at', $now->month)
                ->whereYear('start_at', $now->year),
        };
    }

    private function applyStatusFilter($query, $status)
    {
        if ($status !== 'all') {
            return $query->where('status', $status);
        }
        return $query;
    }

    private function getDashboardStats(array $filters, Carbon $now): array
    {
        $baseQuery = Rapat::query();
        $baseQuery = $this->applyPeriodFilter($baseQuery, $filters['period']);
        $baseQuery = $this->applyStatusFilter($baseQuery, $filters['status']);

        // Current period count
        $currentCount = (clone $baseQuery)
            ->where('status', 'terjadwal')
            ->count();

        // Last period for comparison (always use month for comparison)
        $lastMonthCount = Rapat::where('status', 'terjadwal')
            ->whereMonth('start_at', $now->copy()->subMonth()->month)
            ->whereYear('start_at', $now->copy()->subMonth()->year)
            ->count();

        $comparison = $lastMonthCount > 0
            ? round((($currentCount - $lastMonthCount) / $lastMonthCount) * 100)
            : ($currentCount > 0 ? 100 : 0);

        return [
            'rapat_terjadwal' => $currentCount,
            'rapat_comparison' => $comparison,
            'undangan_pending' => (clone $baseQuery)
                ->where('status', 'terjadwal')
                ->where(function ($q) {
                    $q->whereNull('nomor_surat_anggota')
                        ->orWhereNull('nomor_surat_mitra');
                })
                ->count(),
            'rapat_selesai' => (clone $baseQuery)
                ->where('status', 'selesai')
                ->count(),
            'total_pengguna' => User::whereIn('role', ['admin', 'notulis'])->count(),
        ];
    }

    private function getRapatButuhTindakan(Carbon $now, array $filters)
    {
        $query = Rapat::query()
            ->where(function ($query) use ($now) {
                // Kondisi 1: Rapat draft yang akan datang dalam 7 hari
                $query->where('status', 'draft')
                    ->where('start_at', '>', $now)
                    ->where('start_at', '<=', $now->copy()->addDays(7));
            })
            ->orWhere(function ($query) use ($now) {
                // Kondisi 2: Rapat terjadwal yang belum memiliki nomor surat (berarti belum dikirim notifikasi)
                // dan deadline sudah dekat (dalam 7 hari)
                $query->where('status', 'terjadwal')
                    ->where(function ($q) {
                    $q->whereNull('nomor_surat_anggota')
                        ->orWhereNull('nomor_surat_mitra');
                })
                    ->where('start_at', '>', $now)
                    ->where('start_at', '<=', $now->copy()->addDays(7));
            });

        $query = $this->applyPeriodFilter($query, $filters['period']);
        $query = $this->applyStatusFilter($query, $filters['status']);

        return $query->with('notulis:id,name')
            ->orderBy('start_at')
            ->limit(4)
            ->get()
            ->map(function ($rapat) use ($now) {
                $daysLeft = $now->diffInDays($rapat->start_at, false);

                // Tentukan jenis tindakan yang diperlukan
                $actionType = $rapat->status === 'draft' ? 'lengkapi_rapat' : 'kirim_notifikasi';
                $actionText = $rapat->status === 'draft' ? 'Lengkapi Rapat' : 'Kirim Notifikasi';

                return [
                    'id' => $rapat->id,
                    'title' => $rapat->title,
                    'status' => $rapat->status,
                    'tanggal' => $rapat->start_at->translatedFormat('d M Y'),
                    'location' => $rapat->location,
                    'days_left' => $this->getDaysLeftText($daysLeft),
                    'notulis' => $rapat->notulis->name ?? null,
                    'action_type' => $actionType,
                    'action_text' => $actionText,
                ];
            });
    }

    private function getAgendaAkanDatang(Carbon $now, array $filters)
    {
        $query = Rapat::where('status', 'terjadwal')
            ->where('start_at', '>', $now);

        $query = $this->applyPeriodFilter($query, $filters['period']);
        $query = $this->applyStatusFilter($query, $filters['status']);

        return $query->orderBy('start_at')
            ->limit(5)
            ->get(['id', 'title', 'start_at', 'location']);
    }


    private function getChartAkd(array $filters)
    {
        return AlatKelengkapanDewan::query()
            ->select('alat_kelengkapan_dewans.nama as nama_akd')
            ->selectRaw('COUNT(DISTINCT rapats.id) as jumlah_rapat')

            ->leftJoin('anggota_dewans', 'alat_kelengkapan_dewans.id', '=', 'anggota_dewans.alat_kelengkapan_dewan_id')

            ->join('partisipan_rapats', function ($join) {
                $join->on(function ($query) {
                    $query->on('partisipan_rapats.partisipan_id', '=', 'alat_kelengkapan_dewans.id')
                        ->where('partisipan_rapats.partisipan_type', 'like', '%AlatKelengkapanDewan%');
                })
                    ->orOn(function ($query) {
                        $query->on('partisipan_rapats.partisipan_id', '=', 'anggota_dewans.id')
                            ->where('partisipan_rapats.partisipan_type', 'like', '%AnggotaDewan%');
                    });
            })

            ->join('rapats', 'partisipan_rapats.rapat_id', '=', 'rapats.id')

            ->when(isset($filters['period']) && $filters['period'] !== 'all', function ($q) use ($filters) {
                $now = now();
                if ($filters['period'] === 'today') {
                    $q->whereDate('rapats.start_at', $now->toDateString());
                } elseif ($filters['period'] === 'week') {
                    $q->whereBetween('rapats.start_at', [$now->startOfWeek(), $now->endOfWeek()]);
                } elseif ($filters['period'] === 'year') {
                    $q->whereYear('rapats.start_at', $now->year);
                } else {
                    $q->whereMonth('rapats.start_at', $now->month)->whereYear('rapats.start_at', $now->year);
                }
            })
            ->when(isset($filters['status']) && $filters['status'] !== 'all', function ($q) use ($filters) {
                $q->where('rapats.status', $filters['status']);
            })

            ->groupBy('alat_kelengkapan_dewans.id', 'alat_kelengkapan_dewans.nama')
            ->orderByDesc('jumlah_rapat')
            ->limit(7)
            ->get();
    }

    private function getStatusDistribution(array $filters)
    {
        $query = Rapat::query();
        $query = $this->applyPeriodFilter($query, $filters['period']);

        if ($filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        $statusCounts = $query->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->get();

        $statusColors = [
            'draft' => '#6B7280',
            'terjadwal' => '#F59E0B',
            'selesai' => '#10B981',
            'dibatalkan' => '#EF4444',
        ];

        return $statusCounts->map(function ($item) use ($statusColors) {
            $statusLabels = [
                'draft' => 'Draft',
                'terjadwal' => 'Terjadwal',
                'selesai' => 'Selesai',
            ];

            return [
                'value' => $item->count,
                'name' => $statusLabels[$item->status] ?? ucfirst($item->status),
                'itemStyle' => ['color' => $statusColors[$item->status] ?? '#6B7280']
            ];
        });
    }

    private function getMonthlyTrend(Carbon $now, array $filters)
    {
        $trend = collect();

        for ($i = 5; $i >= 0; $i--) {
            $date = $now->copy()->subMonths($i);

            $query = Rapat::whereYear('start_at', $date->year)
                ->whereMonth('start_at', $date->month);

            // Apply status filter to monthly trend
            if ($filters['status'] !== 'all') {
                $query->where('status', $filters['status']);
            }

            $count = $query->count();

            $trend->push([
                'month' => $date->translatedFormat('M Y'),
                'count' => $count
            ]);
        }

        return $trend;
    }

    private function getAktivitasTerbaru()
    {
        return NotificationLog::with(['sender:id,name', 'rapat:id,title'])
            ->latest()
            ->limit(8)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'type' => 'notification',
                    'text' => "mengirim notifikasi '{$log->rapat->title}' ke {$log->total_recipients} penerima",
                    'user' => $log->sender->name ?? 'Sistem',
                    'time' => $log->created_at->diffForHumans(),
                ];
            });
    }

    private function getDaysLeftText(int $daysLeft): string
    {
        return match ($daysLeft) {
            0 => 'Hari ini!',
            1 => 'Besok',
            default => "{$daysLeft} hari lagi"
        };
    }
}
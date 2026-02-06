<?php

namespace App\Http\Controllers;

use App\Models\Rapat;
use App\Models\User;
use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use DB;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;
use Str;

class WelcomeController extends Controller
{
    public function index(Request $request): Response
    {
        $now = now();

        $agendas = Rapat::whereIn('status', ['terjadwal', 'selesai'])
            ->where('start_at', '>=', $now->startOfYear())
            ->orderBy('start_at', 'desc')
            ->get()
            ->groupBy(function ($date) {
                return Carbon::parse($date->start_at)->format('Y-m-d');
            })
            ->map(function ($group) {
                return $group->map(function ($rapat) {
                    return [
                        'time' => $rapat->start_at->format('H:i'),
                        'title' => $rapat->title,
                        'category' => $rapat->jenis,
                        'location' => $rapat->location,
                        'participants' => ($rapat->jumlah_anggota + $rapat->jumlah_mitra) . ' Peserta',
                        'description' => $rapat->description ?? 'Tidak ada deskripsi.',
                    ];
                });
            });

        $query = Rapat::query()
            ->where('status', 'selesai')
            ->whereNotNull('path_notulensi');

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('jenis', $request->category);
        }

        $notulensis = $query->orderBy('start_at', 'desc')
            ->paginate(5)
            ->onEachSide(1)
            ->withQueryString() // Agar filter tidak hilang saat pindah halaman
            ->through(function ($rapat) {
                return [
                    'id' => $rapat->id,
                    'title' => $rapat->title,
                    'date' => $rapat->start_at->translatedFormat('d M Y'),
                    'day' => $rapat->start_at->format('d'),
                    'month' => $rapat->start_at->translatedFormat('M'),
                    'time' => $rapat->start_at->format('H:i') . ' - ' . $rapat->end_at->translatedFormat('H:i') . ' WITA',
                    'location' => $rapat->location,
                    'category' => $rapat->jenis,
                    'summary' => Str::limit(strip_tags($rapat->description), 100),
                    'download_url' => asset('storage/' . $rapat->path_notulensi),
                    'view_url' => asset('storage/' . $rapat->path_notulensi), // Sama, karena browser otomatis preview PDF
                ];
            });

        // 1. Data Tren Rapat per Bulan (Tahun Ini)
        $monthlyData = Rapat::select(
            DB::raw('MONTH(start_at) as month'),
            DB::raw('COUNT(*) as count')
        )
            ->whereYear('start_at', date('Y'))
            ->where('status', 'selesai')
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('count', 'month')
            ->toArray();

        // Normalisasi data bulan (isi 0 jika bulan kosong)
        $chartTrend = [];
        for ($i = 1; $i <= 12; $i++) {
            $chartTrend[] = $monthlyData[$i] ?? 0;
        }

        // 2. Data Distribusi Jenis Rapat
        $chartDistribution = Rapat::select('jenis', DB::raw('count(*) as total'))
            ->where('status', 'selesai')
            ->groupBy('jenis')
            ->get()
            ->map(function ($item) {
                return ['name' => $item->jenis, 'value' => $item->total];
            });

        // 3. Stats Ringkasan
        $summary = [
            'total_rapat' => Rapat::where('status', 'selesai')->count(),
            'total_dokumen' => Rapat::whereNotNull('path_notulensi')->count(),
            'persentase_hadir' => '94%', 
        ];

        return Inertia::render('Welcome', [
            'agendaData' => $agendas,
            'notulensiData' => $notulensis,
            'stats' => [
                'trend' => $chartTrend,
                'distribution'=> $chartDistribution,
                'summary'=> $summary
            ],
            'filters' => $request->only(['search', 'category']),
            'canLogin' => \Illuminate\Support\Facades\Route::has('login'),
        ]);
    }
}
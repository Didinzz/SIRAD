<?php

namespace App\Http\Controllers;

use App\Models\JenisRapat;
use App\Models\Rapat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WelcomeController extends Controller
{
    /**
     * Menampilkan Landing Page Utama
     */
    public function index(Request $request): Response
    {
        // Set locale agar nama bulan dalam Bahasa Indonesia (Januari, Februari, dst)
        Carbon::setLocale('id');
        $now = now();

        $availableYears = Rapat::selectRaw('YEAR(start_at) as year')
            ->distinct()
            ->orderBy('year', 'desc')
            ->pluck('year');

        // Ambil tahun dari request (default tahun sekarang)
        $selectedYear = $request->input('year', $now->year);

        $agendas = Rapat::with('jenisRapat')
            ->whereIn('status', ['terjadwal', 'selesai'])
            ->where('start_at', '>=', $now->copy()->startOfYear())
            ->orderBy('start_at', 'desc')
            ->get()
            ->groupBy(fn($rapat) => $rapat->start_at->format('Y-m-d'))
            ->map(fn($group) => $group->map(fn($rapat) => [
                'time' => $rapat->start_at->format('H:i'),
                'title' => $rapat->title,
                'category' => $rapat->jenisRapat->nama ?? 'Umum',
                'location' => $rapat->location,
                'participants' => 'Peserta Terdaftar',
                'description' => $rapat->description ?? 'Tidak ada deskripsi rapat.',
            ]));

        // Syarat: Status Selesai dan File Notulensi tersedia
        $query = Rapat::with('jenisRapat')
            ->where('status', 'selesai')
            ->whereNotNull('path_notulensi');

        // Filter: Pencarian judul
        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        // Filter: Kategori (jenis_rapat_id)
        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('jenis_rapat_id', $request->category);
        }

        // Paginate 4 data agar pas dengan layout 2 tingkat (2x2) sesuai permintaan Anda
        $notulensis = $query->orderBy('start_at', 'desc')->paginate(4)->withQueryString();

        // Transformasi data untuk Frontend
        $notulensiDataMapped = $notulensis->through(fn($rapat) => [
            'id' => $rapat->id,
            'title' => $rapat->title,
            'day' => $rapat->start_at->format('d'),
            'month' => $rapat->start_at->translatedFormat('M'),
            'location' => $rapat->location,
            'category' => $rapat->jenisRapat->nama ?? 'Umum',
            'summary' => Str::limit(strip_tags($rapat->description), 120),
            'download_url' => asset('storage/' . $rapat->path_notulensi),
            'view_url' => asset('storage/' . $rapat->path_notulensi),
        ]);


        // A. Tren Bulanan (Tahun Berjalan)
        $monthlyCounts = Rapat::select(DB::raw('MONTH(start_at) as month'), DB::raw('COUNT(*) as total'))
            ->whereYear('start_at', $selectedYear)
            ->where('status', 'selesai')
            ->groupBy('month')
            ->pluck('total', 'month')
            ->toArray();

        // Pastikan array berisi 12 bulan meskipun datanya 0
        $chartTrend = [];
        for ($i = 1; $i <= 12; $i++) {
            $chartTrend[] = $monthlyCounts[$i] ?? 0;
        }

        // B. Distribusi Jenis Rapat (Doughnut Chart)
        $chartDistribution = Rapat::join('jenis_rapats', 'rapats.jenis_rapat_id', '=', 'jenis_rapats.id')
            ->select('jenis_rapats.nama as name', DB::raw('count(*) as value'))
            ->where('rapats.status', 'selesai')
            ->whereYear('rapats.start_at', $selectedYear)
            ->groupBy('jenis_rapats.nama')->get();

        // C. Ringkasan Angka
        $summary = [
            'total_rapat' => Rapat::where('status', 'selesai')->count(),
            'total_dokumen' => Rapat::whereNotNull('path_notulensi')->count(),
        ];

        $jenisRapatList = JenisRapat::orderBy('nama', 'asc')->get(['id', 'nama']);

        return Inertia::render('Welcome', [
            'agendaData' => $agendas,
            'notulensiData' => $notulensiDataMapped,
            'jenisRapatList' => $jenisRapatList,
            'stats' => [
                'trend' => $chartTrend,
                'distribution' => $chartDistribution,
                'summary' => $summary,
            ],
            'selectedYear' => (int)$selectedYear,
            'availableYears' => $availableYears,
            'filters' => $request->only(['search', 'category']),
            'canLogin' => \Illuminate\Support\Facades\Route::has('login'),
        ]);
    }
}
<?php

namespace App\Http\Controllers;

use App\Models\Rapat;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class DashboardNotulisController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();
        $now = now();

        // Ambil semua rapat yang ditugaskan ke notulis ini
        $rapatSaya = Rapat::where('notulis_id', $user->id)
            ->where('status', 'terjadwal')
            ->orderBy('start_at', 'desc')
            ->get();

        // Hitung stats
        $stats = [
            'total_rapat' => $rapatSaya->count(),
            'belum_upload' => $rapatSaya->where('status', 'selesai')
                ->filter(function ($rapat) {
                    return empty($rapat->path_notulensi) ||
                        empty($rapat->path_daftar_hadir) ||
                        empty($rapat->path_laporan) ||
                        empty($rapat->path_foto);
                })->count(),
            'deadline_dekat' => $rapatSaya->filter(function ($rapat) use ($now) {
                $endDate = $rapat->end_at ?? $rapat->start_at;
                return $endDate->gt($now) && $endDate->lte($now->copy()->addDays(7));
            })->count(),
            'selesai' => $rapatSaya->where('status', 'selesai')
                ->filter(function ($rapat) {
                    return !empty($rapat->path_notulensi) &&
                        !empty($rapat->path_daftar_hadir) &&
                        !empty($rapat->path_laporan) &&
                        !empty($rapat->path_foto);
                })->count(),
        ];

        // Rapat yang mendekati deadline (3 hari ke depan)
        $rapatMendesak = $rapatSaya->filter(function ($rapat) use ($now) {
            $endDate = $rapat->end_at ?? $rapat->start_at;
            return $endDate->gt($now) && $endDate->lte($now->copy()->addDays(3)) &&
                (empty($rapat->path_notulensi) || empty($rapat->path_daftar_hadir));
        })->values();

        // Rapat terbaru (7 hari terakhir)
        $rapatTerbaru = $rapatSaya->filter(function ($rapat) use ($now) {
            return $rapat->created_at->gte($now->copy()->subDays(7));
        })->values();

        return Inertia::render('Notulensi/Dashboard/Index', [
            'stats' => $stats,
            'rapatSaya' => $rapatSaya,
            'rapatMendesak' => $rapatMendesak,
            'rapatTerbaru' => $rapatTerbaru,
        ]);
    }
}
<?php

namespace App\Http\Controllers;

use App\Models\Rapat;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class DashboardNotulisController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();
        $now = now();

        // PERBAIKAN 1: Ambil SEMUA rapat (Terjadwal & Selesai)
        // Jangan filter 'terjadwal' di sini agar data 'selesai' ikut terambil untuk statistik.
        $semuaRapat = Rapat::where('notulis_id', $user->id)
            ->whereIn('status', ['terjadwal', 'selesai'])
            ->orderBy('start_at', 'desc')
            ->get();

        // Pisahkan Collection untuk kebutuhan tampilan
        $rapatTerjadwal = $semuaRapat->where('status', 'terjadwal');
        $rapatSelesai = $semuaRapat->where('status', 'selesai');

        // Hitung stats
        $stats = [
            'total_rapat' => $semuaRapat->count(), // Hitung dari semua data

            'belum_lengkap' => $rapatTerjadwal->filter(function ($rapat) {
                // 1. Hitung berapa dokumen yang sudah ada isinya
                $jumlahDokumen = 0;
                if (!empty($rapat->path_notulensi))
                    $jumlahDokumen++;
                if (!empty($rapat->path_daftar_hadir))
                    $jumlahDokumen++;
                if (!empty($rapat->path_laporan))
                    $jumlahDokumen++;
                if (!empty($rapat->path_foto))
                    $jumlahDokumen++;

                // 2. KONDISI:
                // Return TRUE jika: Sudah ada upload (>0) TAPI Belum Lengkap (<4)
                return $jumlahDokumen > 0 && $jumlahDokumen < 4;
            })->count(),

            'deadline_dekat' => $rapatTerjadwal->filter(function ($rapat) use ($now) {
                $endDate = $rapat->end_at ?? $rapat->start_at;
                // Deadline dekat (H-7) hanya relevan untuk rapat terjadwal
                return $endDate->gt($now) && $endDate->lte($now->copy()->addDays(7));
            })->count(),

            'selesai' => $rapatSelesai->filter(function ($rapat) {
                // Rapat dianggap 'fully complete' jika status selesai DAN dokumen lengkap
                return !empty($rapat->path_notulensi) &&
                    !empty($rapat->path_daftar_hadir) &&
                    !empty($rapat->path_laporan) &&
                    !empty($rapat->path_foto);
            })->count(),
        ];

        // Rapat yang mendekati deadline (3 hari ke depan) - Fokus pada yang terjadwal
        $rapatMendesak = $rapatTerjadwal->filter(function ($rapat) use ($now) {
            $endDate = $rapat->end_at ?? $rapat->start_at;
            return $endDate->gt($now) && $endDate->lte($now->copy()->addDays(3));
        })->values();

        // Rapat terbaru (baru dibuat 7 hari terakhir) - Bisa dari semua status
        $rapatTerbaru = $semuaRapat->filter(function ($rapat) use ($now) {
            return $rapat->created_at->gte($now->copy()->subDays(7));
        })->values();


        return Inertia::render('Notulensi/Dashboard/Index', [
            'stats' => $stats,
            'rapatSaya' => $rapatTerjadwal->values(),
            'rapatMendesak' => $rapatMendesak,
            'rapatTerbaru' => $rapatTerbaru,
        ]);
    }
}
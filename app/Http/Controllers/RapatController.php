<?php

namespace App\Http\Controllers;

use App\Http\Requests\RapatFormRequest;
use App\Models\AlatKelengkapanDewan;
use App\Models\AnggotaDewan;
use App\Models\JenisRapat;
use App\Models\MitraEksternal;
use App\Models\PartisipanRapat;
use App\Models\Rapat;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RapatController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        $query = Rapat::query()
            ->whereIn('status', ['draft', 'terjadwal', 'selesai', 'dibatalkan'])
            // [MODIFIKASI] Load relasi jenisRapat
            ->with(['notulis', 'partisipanRapats.partisipan', 'jenisRapat']);

        if ($user->role === 'notulis') {
            $query->where('notulis_id', $user->id);
        }

        $meetings = $query->get()
            ->map(function ($r) {
                return [
                    'id' => $r->id,
                    'title' => $r->title,
                    'start' => $r->start_at->setTimezone('Asia/Makassar')->toIso8601String(),
                    'end' => $r->end_at ? $r->end_at->setTimezone('Asia/Makassar')->toIso8601String() : null,
                    'extendedProps' => [
                        'description' => $r->description,
                        // [MODIFIKASI] Ganti jenis string ke ID
                        'jenis_rapat_id' => $r->jenis_rapat_id,
                        'jenis_rapat_nama' => $r->jenisRapat->nama ?? '-', // Tambahan info nama
                        'status' => $r->status,
                        'confidentiality' => $r->confidentiality,
                        'location' => $r->location,
                        'notulis_id' => $r->notulis_id,
                        'notulis_name' => $r->notulis->name ?? null,
                        'peserta_groups' => $this->formatPesertaGroups($r),
                    ],
                    'status' => $r->status,
                    'location' => $r->location,
                ];
            });

        $listAkd = AlatKelengkapanDewan::orderBy('nama')->get(['id', 'nama']);
        $listNotulis = User::where('role', 'notulis')->orderBy('name')->get(['id', 'name']);

        $listAnggota = AnggotaDewan::with('alatKelengkapanDewan:id,nama')
            ->orderBy('nama')
            ->get(['id', 'nama', 'alat_kelengkapan_dewan_id', 'posisi']);

        $listMitra = MitraEksternal::with('alatKelengkapanDewan')
            ->orderBy('nama_mitra')
            ->get(['id', 'nama_mitra', 'alat_kelengkapan_dewan_id']);

        $listJenisRapat = JenisRapat::with('akds:id,nama')->orderBy('nama')->get(['id', 'nama']);

        return Inertia::render('Rapat/Index', [
            'meetings' => $meetings,
            'canEditEvents' => auth()->user()?->role === 'admin',
            'timeZone' => 'Asia/Makassar',
            'auth' => [
                'user' => [
                    'id' => Auth::id(),
                    'role' => Auth::user()->role,
                    'name' => Auth::user()->name,
                ]
            ],
            'alatKelengkapanDewans' => $listAkd,
            'notulis' => $listNotulis,
            'anggotaDewans' => $listAnggota,
            'mitraEksternals' => $listMitra,
            'jenisRapatList' => $listJenisRapat,
        ]);
    }

    private function formatPesertaGroups($rapat)
    {
        $pesertaGroups = [];
        $groupedParticipants = [];

        foreach ($rapat->partisipanRapats as $partisipan) {
            if (!$partisipan->partisipan) {
                continue;
            }

            $akdId = null;
            $participantData = null;

            if ($partisipan->partisipan_type === 'App\\Models\\AnggotaDewan') {
                $anggota = $partisipan->partisipan;
                $akdId = $anggota->alat_kelengkapan_dewan_id ?? null;

                if (!$akdId)
                    continue;

                $participantData = [
                    'type' => 'anggota',
                    'id' => $anggota->id,
                    'nama' => $anggota->nama,
                    'posisi' => $anggota->posisi ?? '',
                ];
            } elseif ($partisipan->partisipan_type === 'App\\Models\\MitraEksternal') {
                $mitra = $partisipan->partisipan;
                $akdId = $mitra->alat_kelengkapan_dewan_id ?? null;

                if (!$akdId)
                    continue;

                $participantData = [
                    'type' => 'mitra',
                    'id' => $mitra->id,
                    'nama' => $mitra->nama_mitra,
                ];
            }

            if ($akdId && $participantData) {
                if (!isset($groupedParticipants[$akdId])) {
                    $akdNama = 'Unknown';
                    if ($partisipan->partisipan->alatKelengkapanDewan) {
                        $akdNama = $partisipan->partisipan->alatKelengkapanDewan->nama;
                    }

                    $groupedParticipants[$akdId] = [
                        'alat_kelengkapan_dewan_id' => $akdId,
                        'alat_kelengkapan_dewan_name' => $akdNama,
                        'anggota_ids' => [],
                        'anggota_names' => [],
                        'mitra_ids' => [],
                        'mitra_names' => [],
                    ];
                }

                if ($participantData['type'] === 'anggota') {
                    $groupedParticipants[$akdId]['anggota_ids'][] = $participantData['id'];
                    $namaLengkap = $participantData['nama'];
                    if (!empty($participantData['posisi'])) {
                        $namaLengkap .= ' - ' . $participantData['posisi'];
                    }
                    $groupedParticipants[$akdId]['anggota_names'][] = $namaLengkap;
                } else {
                    $groupedParticipants[$akdId]['mitra_ids'][] = $participantData['id'];
                    $groupedParticipants[$akdId]['mitra_names'][] = $participantData['nama'];
                }
            }
        }

        $pesertaGroups = array_values($groupedParticipants);
        return $pesertaGroups;
    }

    public function store(RapatFormRequest $request)
    {
        $validated = $request->validated();

        try {
            DB::beginTransaction();

            $rapat = Rapat::create([
                'title' => $validated['title'],
                'description' => $validated['description'],
                // [MODIFIKASI] Simpan ID
                'jenis_rapat_id' => $validated['jenis_rapat_id'],
                'status' => $validated['status'],
                'confidentiality' => $validated['confidentiality'],
                'start_at' => $validated['start_at'],
                'end_at' => $validated['end_at'],
                'location' => $validated['location'],
                'notulis_id' => $validated['notulis_id'],
            ]);

            $partisipanData = [];

            foreach ($validated['peserta_groups'] as $group) {
                if (!empty($group['anggota_ids'])) {
                    foreach ($group['anggota_ids'] as $anggotaId) {
                        $partisipanData[] = [
                            'rapat_id' => $rapat->id,
                            'partisipan_id' => $anggotaId,
                            'partisipan_type' => 'App\\Models\\AnggotaDewan',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                    }
                }

                if (!empty($group['mitra_ids'])) {
                    foreach ($group['mitra_ids'] as $mitraId) {
                        $partisipanData[] = [
                            'rapat_id' => $rapat->id,
                            'partisipan_id' => $mitraId,
                            'partisipan_type' => 'App\\Models\\MitraEksternal',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                    }
                }
            }

            if (!empty($partisipanData)) {
                PartisipanRapat::insert($partisipanData);
            }

            DB::commit();

            return redirect()->route('rapat.index')->with('success', 'Rapat berhasil ditambahkan!');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->withErrors(['error' => 'Terjadi kesalahan saat menyimpan data: ' . $e->getMessage()]);
        }
    }

    public function reschedule(Rapat $rapat, Request $request)
    {
        if (!auth()->check()) {
            return redirect()->back()->with('error', 'Anda harus login terlebih dahulu.');
        }

        if (auth()->user()->role !== 'admin') {
            return redirect()->back()->with('error', 'Anda tidak memiliki izin untuk mengubah jadwal rapat.');
        }

        if (!in_array($rapat->status, ['draft', 'terjadwal'])) {
            return redirect()->back()->with('error', "Rapat dengan status '{$rapat->status}' tidak dapat diubah jadwalnya.");
        }

        $validated = $request->validate([
            'start_at' => 'required|date',
            'end_at' => 'nullable|date|after:start',
        ], [
            'start_at.required' => 'Waktu mulai harus diisi.',
        ]);

        try {
            $startDate = Carbon::parse($validated['start_at'])->setTimezone('Asia/Makassar');
            $endDate = $validated['end_at'] ? Carbon::parse($validated['end_at'])->setTimezone('Asia/Makassar') : null;

            if ($startDate->isWeekend()) {
                return redirect()->back()->with('error', 'Tidak dapat menjadwalkan rapat di hari weekend.');
            }

            $today = Carbon::today('Asia/Makassar');
            if ($startDate->lt($today)) {
                return redirect()->back()->with('error', 'Tidak dapat menjadwalkan rapat di tanggal lampau.');
            }

            if ($endDate && $startDate->diffInMinutes($endDate) < 15) {
                return redirect()->back()->with('error', 'Durasi rapat minimal 15 menit.');
            }

            $rapat->update([
                'start_at' => $startDate,
                'end_at' => $endDate,
            ]);

            return redirect()->back()->with('success', 'Jadwal rapat berhasil diubah');

        } catch (\Exception $e) {
            \Log::error('Reschedule error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Terjadi kesalahan: ' . $e->getMessage());
        }
    }

    public function update(RapatFormRequest $request, Rapat $rapat)
    {
        $validated = $request->validated();
        try {
            DB::beginTransaction();

            $rapat->update([
                'title' => $validated['title'],
                'description' => $validated['description'],
                // [MODIFIKASI] Update ID
                'jenis_rapat_id' => $validated['jenis_rapat_id'],
                'status' => $validated['status'],
                'confidentiality' => $validated['confidentiality'],
                'start_at' => $validated['start_at'],
                'end_at' => $validated['end_at'],
                'location' => $validated['location'],
                'notulis_id' => $validated['notulis_id'],
            ]);

            $rapat->partisipanRapats()->delete();

            $partisipanData = [];

            foreach ($validated['peserta_groups'] as $group) {
                if (!empty($group['anggota_ids'])) {
                    foreach ($group['anggota_ids'] as $anggotaId) {
                        $partisipanData[] = [
                            'rapat_id' => $rapat->id,
                            'partisipan_id' => $anggotaId,
                            'partisipan_type' => 'App\\Models\\AnggotaDewan',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                    }
                }

                if (!empty($group['mitra_ids'])) {
                    foreach ($group['mitra_ids'] as $mitraId) {
                        $partisipanData[] = [
                            'rapat_id' => $rapat->id,
                            'partisipan_id' => $mitraId,
                            'partisipan_type' => 'App\\Models\\MitraEksternal',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                    }
                }
            }

            if (!empty($partisipanData)) {
                PartisipanRapat::insert($partisipanData);
            }

            DB::commit();

            return redirect()->route('rapat.index')->with('success', 'Rapat berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->withErrors(['error' => 'Terjadi kesalahan saat memperbarui data: ' . $e->getMessage()]);
        }
    }

    public function destroy(Rapat $rapat)
    {
        try {
            DB::beginTransaction();
            $rapat->partisipanRapats()->delete();
            $rapat->delete();
            DB::commit();
            return redirect()->route('rapat.index')->with('success', 'Rapat berhasil dihapus!');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->withErrors(['error' => 'Terjadi kesalahan saat menghapus rapat: ' . $e->getMessage()]);
        }
    }

    public function updateUndanganDetails(Request $request, Rapat $rapat): RedirectResponse
    {
        if (auth()->user()->role !== 'admin') {
            return back()->with('error', 'Hanya admin yang boleh melakukan ini.');
        }


        $validated = $request->validate([
            'nomor_surat_anggota' => ['required', 'string', 'max:255'],
            'catatan_anggota' => ['nullable', 'string'],
            'nomor_surat_mitra' => ['required', 'string', 'max:255'],
            'catatan_mitra' => ['nullable', 'string'],
            'signer_type' => ['required', 'in:ketua,wakil_1,wakil_2'],
        ]);

        if(empty($rapat->qr_code_hash)){
            $validated['qr_code_hash'] = Str::random(64);
        }

        $rapat->update($validated);

        return redirect()->back()->with('success', 'Detail undangan tersimpan.');
    }
}
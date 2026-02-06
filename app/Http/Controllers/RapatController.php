<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use App\Models\PartisipanRapat;
use App\Models\Rapat;
use App\Models\User;
use Carbon\Carbon;
use DB;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class RapatController extends Controller
{
    // Di controller yang mengirim data events (misal: Index method)
    public function index()
    {
        $user = auth()->user();

        $canEditEvents = $user->role === 'admin' || $user->role === 'notulis';


        $query = Rapat::query()
            ->whereIn('status', ['draft', 'terjadwal', 'selesai', 'dibatalkan'])
            ->with(['notulis', 'partisipanRapats.partisipan']); // Tambahkan eager loading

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
                        'description' => $r->description, // Pastikan field description ada di model
                        'jenis' => $r->jenis, // Pastikan field jenis ada di model
                        'status' => $r->status,
                        'confidentiality' => $r->confidentiality, // Pastikan field confidentiality ada di model
                        'location' => $r->location,
                        'notulis_id' => $r->notulis_id,
                        'notulis_name' => $r->notulis->name ?? null,
                        'peserta_groups' => $this->formatPesertaGroups($r),
                    ],
                    'status' => $r->status,
                    'location' => $r->location,
                ];
            });



        // Ambil SEMUA AKD
        $listAkd = AlatKelengkapanDewan::orderBy('nama')->get(['id', 'nama']);

        // Ambil SEMUA Notulis
        $listNotulis = User::where('role', 'notulis')->orderBy('name')->get(['id', 'name']);

        // Ambil SEMUA Anggota Dewan (dan AKD mereka untuk filtering)
        $listAnggota = AnggotaDewan::with('alatKelengkapanDewan:id,nama')
            ->orderBy('nama')
            ->get(['id', 'nama', 'alat_kelengkapan_dewan_id', 'posisi']);

        // Ambil SEMUA Mitra (dan AKD mereka untuk filtering)
        $listMitra = MitraEksternal::with('alatKelengkapanDewan')
            ->get(['id', 'nama_mitra', 'alat_kelengkapan_dewan_id']);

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
        ]);
    }

    private function formatPesertaGroups($rapat)
    {
        $pesertaGroups = [];

        // Kelompokkan peserta berdasarkan alat_kelengkapan_dewan_id
        $groupedParticipants = [];

        foreach ($rapat->partisipanRapats as $partisipan) {
            // Pastikan partisipan tidak null
            if (!$partisipan->partisipan) {
                continue; // Skip jika partisipan null
            }

            $akdId = null;
            $participantData = null;

            if ($partisipan->partisipan_type === 'App\\Models\\AnggotaDewan') {
                $anggota = $partisipan->partisipan;

                // Pastikan alat_kelengkapan_dewan_id ada
                $akdId = $anggota->alat_kelengkapan_dewan_id ?? null;

                if (!$akdId) {
                    continue; // Skip jika tidak ada AKD ID
                }

                $participantData = [
                    'type' => 'anggota',
                    'id' => $anggota->id,
                    'nama' => $anggota->nama,
                    'posisi' => $anggota->posisi ?? '',
                ];
            } elseif ($partisipan->partisipan_type === 'App\\Models\\MitraEksternal') {
                $mitra = $partisipan->partisipan;

                // Pastikan alat_kelengkapan_dewan_id ada
                $akdId = $mitra->alat_kelengkapan_dewan_id ?? null;

                if (!$akdId) {
                    continue; // Skip jika tidak ada AKD ID
                }

                $participantData = [
                    'type' => 'mitra',
                    'id' => $mitra->id,
                    'nama' => $mitra->nama_mitra,
                ];
            }

            if ($akdId && $participantData) {
                if (!isset($groupedParticipants[$akdId])) {
                    // Dapatkan nama AKD dengan pengecekan null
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

        // Konversi ke array indexed
        $pesertaGroups = array_values($groupedParticipants);

        return $pesertaGroups;
    }


    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'jenis' => 'required|string',
            'status' => 'required|in:draft,terjadwal,selesai,dibatalkan',
            'confidentiality' => 'required|in:terbuka,terbatas,rahasia',
            'start_at' => [
                'required',
                'date',
                'after_or_equal:today',
                'start_at' => [
                    'required',
                    'date',
                    'after_or_equal:today',
                    function ($attribute, $value, $fail) {
                        $startAt = Carbon::parse($value);
                        $hour = $startAt->hour;
                        $minute = $startAt->minute;

                        // Validasi: harus antara jam 08:00 - 16:00
                        if ($hour < 8 || $hour >= 16) {
                            $fail('Waktu mulai harus antara jam 08:00 - 16:00.');
                        }
                    },
                ],
            ],
            'end_at' => [
                'required',
                'date',
                'after:start_at',
                function ($attribute, $value, $fail) use ($request) {
                    $startAt = Carbon::parse($request->start_at);
                    $endAt = Carbon::parse($value);

                    // Validasi jam selesai harus antara 08:00 - 16:00
                    $endHour = $endAt->hour;
                    $endMinute = $endAt->minute;

                    if ($endHour < 8 || $endHour > 16) {
                        $fail('Waktu selesai harus antara jam 08:00 - 16:00.');
                    }

                    // Validasi: minimal 30 menit setelah start_at
                    $minEndTime = $startAt->copy()->addMinutes(30);
                    if ($endAt->lt($minEndTime)) {
                        $fail('Waktu selesai minimal 30 menit setelah waktu mulai.');
                    }

                    // Validasi: tidak boleh melebihi batas jam kerja
                    $maxEndTime = $startAt->copy()->setTime(16, 0, 0); // Jam 16:00
                    if ($endAt->gt($maxEndTime)) {
                        $fail('Waktu selesai tidak boleh melebihi jam 16:00.');
                    }
                },
            ],
            'location' => 'required|string|max:255',
            'notulis_id' => 'required|exists:users,id',
            'peserta_groups' => 'required|array|min:1',
            'peserta_groups.*.alat_kelengkapan_dewan_id' => 'required|exists:alat_kelengkapan_dewans,id',
            'peserta_groups.*.anggota_ids' => 'nullable|array',
            'peserta_groups.*.anggota_ids.*' => 'exists:anggota_dewans,id',
            'peserta_groups.*.mitra_ids' => 'nullable|array',
            'peserta_groups.*.mitra_ids.*' => 'exists:mitra_eksternals,id',
        ], [
            'end_at.after' => 'waktu selesai harus setelah waktu mulai.',
        ]);

        try {
            DB::beginTransaction();

            // Create rapat
            $rapat = Rapat::create([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'jenis' => $validated['jenis'],
                'status' => $validated['status'],
                'confidentiality' => $validated['confidentiality'],
                'start_at' => $validated['start_at'],
                'end_at' => $validated['end_at'],
                'location' => $validated['location'],
                'notulis_id' => $validated['notulis_id'],
            ]);

            // Process peserta groups and create partisipan_rapat records
            $partisipanData = [];

            foreach ($validated['peserta_groups'] as $group) {
                // Add anggota dewan participants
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

                // Add mitra eksternal participants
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

            // Batch insert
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
            // 🔥 PASTIKAN: Gunakan timezone yang konsisten
            $startDate = Carbon::parse($validated['start_at'])->setTimezone('Asia/Makassar');
            $endDate = $validated['end_at'] ? Carbon::parse($validated['end_at'])->setTimezone('Asia/Makassar') : null;


            // Validasi weekend
            if ($startDate->isWeekend()) {
                return redirect()->back()->with('error', 'Tidak dapat menjadwalkan rapat di hari weekend.');
            }

            // Validasi tanggal lampau
            $today = Carbon::today('Asia/Makassar');
            if ($startDate->lt($today)) {
                return redirect()->back()->with('error', 'Tidak dapat menjadwalkan rapat di tanggal lampau.');
            }

            // Validasi durasi minimal 15 menit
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


    // app/Policies/RapatPolicy.php
    public function update(User $user, Rapat $rapat, Request $request)
    {
        // Contoh: hanya admin atau notulis yang bisa edit
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'jenis' => 'required|string',
            'status' => 'required|in:draft,terjadwal,selesai,dibatalkan',
            'confidentiality' => 'required|in:terbuka,terbatas,rahasia',
            'start_at' => 'required|date',
            'end_at' => 'nullable|date|after:start_at',
            'location' => 'required|string|max:255',
            'notulis_id' => 'required|exists:users,id',
            'peserta_groups' => 'required|array|min:1',
            'peserta_groups.*.alat_kelengkapan_dewan_id' => 'required|exists:alat_kelengkapan_dewans,id',
            'peserta_groups.*.anggota_ids' => 'nullable|array',
            'peserta_groups.*.anggota_ids.*' => 'exists:anggota_dewans,id',
            'peserta_groups.*.mitra_ids' => 'nullable|array',
            'peserta_groups.*.mitra_ids.*' => 'exists:mitra_eksternals,id',
        ]);

        try {
            DB::beginTransaction();

            // Update rapat
            $rapat->update([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'jenis' => $validated['jenis'],
                'status' => $validated['status'],
                'confidentiality' => $validated['confidentiality'],
                'start_at' => $validated['start_at'],
                'end_at' => $validated['end_at'],
                'location' => $validated['location'],
                'notulis_id' => $validated['notulis_id'],
            ]);

            // Hapus semua partisipan lama
            $rapat->partisipanRapats()->delete();

            // Tambah partisipan baru
            $partisipanData = [];

            foreach ($validated['peserta_groups'] as $group) {
                // Add anggota dewan participants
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

                // Add mitra eksternal participants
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

            // Batch insert partisipan baru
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

            // Hapus semua partisipan terlebih dahulu
            $rapat->partisipanRapats()->delete();

            // Hapus rapat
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

        // --- PERBAIKAN: Validasi 4 kolom baru ---
        $validated = $request->validate([
            'nomor_surat_anggota' => ['required', 'string', 'max:255'],
            'catatan_anggota' => ['nullable', 'string'],
            'nomor_surat_mitra' => ['required', 'string', 'max:255'],
            'catatan_mitra' => ['nullable', 'string'],
        ]);

        $rapat->update($validated);

        return redirect()->back()->with('success', 'Detail undangan tersimpan.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use App\Models\AnggotaDewan;
use App\Models\MitraEksternal;
use App\Models\Rapat;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

class RapatController extends Controller
{
    private string $tz = 'Asia/Makassar';

    public function index()
    {
        $user = auth()->user();
        $tahunIni = (int) date('Y');

        $query = Rapat::query()
            ->select(['id', 'title', 'start_at', 'end_at', 'status', 'location', 'notulis_id'])
            ->with(['notulis:id,name'])
            ->whereYear('start_at', $tahunIni);

        if ($user->role === 'notulis') {
            $query->where('notulis_id', $user->id);
        }

        $meetings = $query->orderBy('start_at')->get()->map(function ($rapat) {
            return [
                'id' => $rapat->id,
                'title' => $rapat->title,
                'start' => $rapat->start_at->toISOString(),
                'end' => $rapat->end_at?->toISOString(),
                'extendedProps' => [
                    'status' => $rapat->status,
                    'location' => $rapat->location,
                ],
                'editable' => in_array($rapat->status, ['draft', 'terjadwal']),
            ];
        });

        return Inertia::render('Admin/Rapat/JadwalRapatIndex', [
            'meetings' => $meetings,
            'currentYear' => $tahunIni,
            'isAdmin' => $user->role === 'admin',
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateRapatRequest($request);

        try {
            DB::transaction(function () use ($validated) {
                $rapat = Rapat::create([
                    'title' => $validated['title'],
                    'location' => $validated['location'],
                    'start_at' => Carbon::parse($validated['start_at'])->timezone($this->tz),
                    'end_at' => isset($validated['end_at']) ? Carbon::parse($validated['end_at'])->timezone($this->tz) : null,
                    'notulis_id' => $validated['notulis_id'],
                    'jenis' => $validated['jenis'],
                    'status' => $validated['status'],
                    'confidentiality' => $validated['confidentiality'],
                    'description' => $validated['description'],
                ]);

                $this->syncParticipants($rapat, $validated['partisipan']);
            });

            return redirect()->route('admin.rapat.index')->with('success', 'Rapat berhasil dibuat.');

        } catch (Throwable $e) {
            return back()->withInput()->with('error', 'Gagal membuat rapat. Silakan coba lagi.');
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $rapat = Rapat::findOrFail($id);
            $validated = $this->validateRapatRequest($request, true);

            DB::transaction(function () use ($rapat, $validated) {
                $rapat->update([
                    'title' => $validated['title'],
                    'location' => $validated['location'],
                    'start_at' => Carbon::parse($validated['start_at'])->timezone($this->tz),
                    'end_at' => isset($validated['end_at']) ? Carbon::parse($validated['end_at'])->timezone($this->tz) : null,
                    'notulis_id' => $validated['notulis_id'],
                    'jenis' => $validated['jenis'],
                    'status' => $validated['status'],
                    'confidentiality' => $validated['confidentiality'],
                    'description' => $validated['description'],
                ]);

                $this->syncParticipants($rapat, $validated['partisipan']);
            });

            return redirect()->route('admin.rapat.index')->with('success', 'Rapat berhasil diperbarui.');

        } catch (Throwable $e) {
            return back()->withInput()->with('error', 'Gagal memperbarui rapat. Silakan coba lagi.');
        }
    }

    public function updateSchedule(Request $request, $id)
    {
        try {
            $rapat = Rapat::findOrFail($id);

            $validated = $request->validate([
                'start_at' => ['required', 'date'],
                'end_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            ]);

            $startAt = Carbon::parse($validated['start_at'])->timezone($this->tz);
            $endAt = isset($validated['end_at']) ? Carbon::parse($validated['end_at'])->timezone($this->tz) : null;

            // Validasi untuk drag & drop
            if ($startAt->isPast() && $rapat->status === 'terjadwal') {
                return back()->with('error', 'Waktu rapat tidak boleh di masa lalu untuk rapat yang terjadwal.');
            }

            if ($endAt && $startAt->diffInHours($endAt) > 8) {
                return back()->with('error', 'Durasi rapat tidak boleh lebih dari 8 jam.');
            }

            // Cek bentrok jadwal
            $overlapping = Rapat::where('location', $rapat->location)
                ->where('id', '!=', $rapat->id)
                ->where(function ($query) use ($startAt, $endAt) {
                    $query->whereBetween('start_at', [$startAt, $endAt ?? $startAt])
                        ->orWhereBetween('end_at', [$startAt, $endAt ?? $startAt])
                        ->orWhere(function ($q) use ($startAt, $endAt) {
                            $q->where('start_at', '<=', $startAt)
                                ->where('end_at', '>=', $endAt ?? $startAt);
                        });
                })->exists();

            if ($overlapping) {
                return back()->with('error', 'Sudah ada rapat di lokasi ini pada waktu yang sama.');
            }

            $rapat->update([
                'start_at' => $startAt,
                'end_at' => $endAt,
            ]);

            return redirect()->route('admin.rapat.index')->with('success', 'Jadwal rapat berhasil diperbarui.');

        } catch (Throwable $e) {
            return back()->with('error', 'Gagal mengupdate jadwal rapat.');
        }
    }

    public function destroy($id)
    {
        try {
            $rapat = Rapat::findOrFail($id);

            DB::transaction(function () use ($rapat) {
                $rapat->akdDiundang()->detach();
                $rapat->anggotaDewanDiundang()->detach();
                $rapat->mitraDiundang()->detach();
                $rapat->delete();
            });

            return redirect()->route('admin.rapat.index')->with('success', 'Rapat berhasil dihapus.');

        } catch (Throwable $e) {
            return back()->with('error', 'Gagal menghapus rapat.');
        }
    }

    /**
     * =========================================================================
     * PRIVATE METHODS
     * =========================================================================
     */

    private function validateRapatRequest(Request $request, bool $isUpdate = false)
    {
        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'start_at' => ['required', 'date'],
            'end_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            'notulis_id' => ['nullable', 'exists:users,id'],
            'jenis' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::in(['draft', 'terjadwal', 'selesai', 'dibatalkan'])],
            'confidentiality' => ['required', Rule::in(['terbuka', 'terbatas', 'rahasia'])],
            'description' => ['nullable', 'string'],
            'partisipan' => ['required', 'array', 'min:1'],
            'partisipan.*' => ['string', 'starts_with:akd-,anggota-,mitra-'],
        ];

        if (!$isUpdate) {
            $rules['status'] = ['required', Rule::in(['draft', 'terjadwal'])];
        }

        return $request->validate($rules, [
            'title.required' => 'Judul rapat harus diisi.',
            'location.required' => 'Lokasi rapat harus diisi.',
            'start_at.required' => 'Waktu mulai harus diisi.',
            'end_at.after_or_equal' => 'Waktu selesai harus setelah atau sama dengan waktu mulai.',
            'jenis.required' => 'Jenis rapat harus dipilih.',
            'status.required' => 'Status rapat harus dipilih.',
            'confidentiality.required' => 'Tingkat kerahasiaan harus dipilih.',
            'partisipan.required' => 'Pilih setidaknya satu partisipan.',
            'partisipan.*.starts_with' => 'Format partisipan tidak valid.',
        ]);
    }

    private function syncParticipants(Rapat $rapat, array $participants)
    {
        $akdIds = [];
        $anggotaIds = [];
        $mitraIds = [];

        foreach ($participants as $participant) {
            if (str_starts_with($participant, 'akd-')) {
                $akdIds[] = (int) substr($participant, 4);
            } elseif (str_starts_with($participant, 'anggota-')) {
                $anggotaIds[] = (int) substr($participant, 8);
            } elseif (str_starts_with($participant, 'mitra-')) {
                $mitraIds[] = (int) substr($participant, 6);
            }
        }

        $rapat->akdDiundang()->sync(
            AlatKelengkapanDewan::whereIn('id', $akdIds)->pluck('id')->toArray()
        );

        $rapat->anggotaDewanDiundang()->sync(
            AnggotaDewan::whereIn('id', $anggotaIds)->pluck('id')->toArray()
        );

        $rapat->mitraDiundang()->sync(
            MitraEksternal::whereIn('id', $mitraIds)->pluck('id')->toArray()
        );
    }
}
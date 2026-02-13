<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use App\Models\JenisRapat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class JenisRapatController extends Controller
{
    public function index(Request $request)
    {
        // 1. Ambil Params
        $perPage = $request->query('per_page', 10);
        $search = $request->query('search');
        $akdId = $request->query('akd_id'); // Filter baru
        $sortField = $request->query('sort_field', 'nama');
        $sortDirection = $request->query('sort_direction', 'asc');

        // Validasi sort
        $allowedSorts = ['nama', 'deskripsi', 'created_at'];
        if (!in_array($sortField, $allowedSorts))
            $sortField = 'nama';

        // 2. Query Builder
        $query = JenisRapat::query()->with('akds:id,nama');

        // 3. Pencarian Teks
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%");
            });
        }

        // 4. Filter Relasi AKD
        if ($akdId) {
            $query->whereHas('akds', function ($q) use ($akdId) {
                $q->where('alat_kelengkapan_dewans.id', $akdId);
            });
        }

        // 5. Eksekusi
        $jenisRapats = $query->orderBy($sortField, $sortDirection)
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString();

        $akds = AlatKelengkapanDewan::orderBy('nama')->get(['id', 'nama']);

        // dd($jenisRapats);

        return Inertia::render('Admin/JenisRapat/Index', [
            'jenisRapats' => $jenisRapats,
            'akds' => $akds,
            'filters' => $request->only(['search', 'per_page', 'sort_field', 'sort_direction', 'akd_id']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'akd_ids' => 'nullable|array', // Array ID AKD
            'akd_ids.*' => 'exists:alat_kelengkapan_dewans,id',
        ]);

        DB::transaction(function () use ($validated) {
            $jenis = JenisRapat::create([
                'nama' => $validated['nama'],
                'deskripsi' => $validated['deskripsi'],
            ]);

            if (!empty($validated['akd_ids'])) {
                $jenis->akds()->sync($validated['akd_ids']);
            }
        });

        return redirect()->back()->with('success', 'Jenis Rapat berhasil ditambahkan');
    }

    public function update(Request $request, JenisRapat $jenisRapat)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'akd_ids' => 'nullable|array',
            'akd_ids.*' => 'exists:alat_kelengkapan_dewans,id',
        ]);

        DB::transaction(function () use ($validated, $jenisRapat) {
            $jenisRapat->update([
                'nama' => $validated['nama'],
                'deskripsi' => $validated['deskripsi'],
            ]);

            $jenisRapat->akds()->sync($validated['akd_ids'] ?? []);
        });

        return redirect()->back()->with('success', 'Jenis Rapat berhasil diperbarui');
    }

    public function destroy(JenisRapat $jenisRapat)
    {
        $jenisRapat->akds()->detach(); // Hapus relasi di pivot
        $jenisRapat->delete();

        return redirect()->back()->with('success', 'Jenis Rapat berhasil dihapus');
    }
}
<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Log;
use Throwable;

class AKDController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // 1. Ambil Parameter Filter
        $perPage = $request->query('per_page', 10);
        $search = $request->query('search');
        $sortField = $request->query('sort_field', 'created_at');
        $sortDirection = $request->query('sort_direction', 'desc');

        // Validasi kolom sorting (Keamanan)
        $allowedSorts = ['nama', 'created_at'];
        if (!in_array($sortField, $allowedSorts)) {
            $sortField = 'created_at';
        }

        // 2. Query Builder
        $query = AlatKelengkapanDewan::query();

        // 3. Logika Pencarian
        if ($search) {
            $query->where('nama', 'like', "%{$search}%");
        }

        // 4. Eksekusi Query
        $alatKelengkapanDewans = $query->orderBy($sortField, $sortDirection)
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString(); // Jaga parameter di pagination links

        return Inertia::render('Admin/AKD/Index', [
            'alatKelengkapanDewans' => $alatKelengkapanDewans,
            'filters' => $request->only(['search', 'per_page', 'sort_field', 'sort_direction']),
        ]);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255', 'unique:alat_kelengkapan_dewans,nama'],
        ], [
            'nama.required' => 'Nama akd wajib diisi.',
            'nama.unique' => 'Nama akd sudah terdaftar.',
        ]);

        AlatKelengkapanDewan::create($validated);

        return redirect()
            ->intended(route('akd.index'))
            ->with('success', 'Akd baru berhasil ditambahkan.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $akd = AlatKelengkapanDewan::findOrFail($id);

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255', Rule::unique('alat_kelengkapan_dewans')->ignore($id)],
        ], [
            'nama.required' => 'Nama akd wajib diisi.',
            'nama.unique' => 'Nama akd sudah terdaftar.',
        ]);

        $akd->update($validated);

        return redirect()
            ->intended(route('akd.index'))
            ->with('success', 'Akd berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $akd = AlatKelengkapanDewan::findOrFail($id);
            $akdNama = $akd->nama;
            $akd->delete();

            return redirect()
                ->intended(route('akd.index'))
                ->with('success', "Akd '$akdNama' berhasil dihapus.");

        } catch (Throwable $e) {
            // Tangani jika ada error foreign key (misal akd masih dipakai)
            Log::error('Gagal hapus Akd: ' . $e->getMessage());
            return back()->with('error', 'Gagal menghapus. Pastikan akd tidak sedang digunakan oleh Pengguna atau Peserta.');
        }
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\UnitKerja;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Log;

class UnitKerjaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $perPage = $request->query('per_page', 10); // Ambil per_page dari request

        $unitKerjas = UnitKerja::latest()
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString();

        // Ganti 'view()' dengan 'Inertia::render()'
        return Inertia::render('Admin/UnitKerja/Index', [
            'unitKerjas' => $unitKerjas,
            'filters' => $request->only(['per_page']),
        ]);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255', 'unique:unit_kerjas,nama'],
        ], [
            'nama.required' => 'Nama unit kerja wajib diisi.',
            'nama.unique' => 'Nama unit kerja sudah terdaftar.',
        ]);


        UnitKerja::create($validated); // Langsung kirim array tervalidasi

        return redirect()
            ->route('unit-kerja.index')
            ->with('success', 'Unit kerja baru berhasil ditambahkan.');
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $unitKerja = UnitKerja::findOrFail($id);

        // --- PERBAIKAN: Standarkan validasi ke 'nama' ---
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255', Rule::unique('unit_kerjas')->ignore($id)],
        ], [
            'nama.required' => 'Nama unit kerja wajib diisi.',
            'nama.unique' => 'Nama unit kerja sudah terdaftar.',
        ]);

        $unitKerja->update($validated);

        return redirect()
            ->route('unit-kerja.index')
            ->with('success', 'Unit kerja berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $unitKerja = UnitKerja::findOrFail($id);
            $unitKerjaNama = $unitKerja->nama;
            $unitKerja->delete();

            return redirect()
                ->route('unit-kerja.index')
                ->with('success', "Unit kerja '$unitKerjaNama' berhasil dihapus.");

        } catch (\Throwable $e) {
            // Tangani jika ada error foreign key (misal unit kerja masih dipakai)
            Log::error('Gagal hapus Unit Kerja: ' . $e->getMessage());
            return back()->with('error', 'Gagal menghapus unit kerja. Pastikan tidak ada peserta atau pengguna yang terkait.');
        }
    }
}

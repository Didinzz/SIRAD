<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use App\Models\MitraEksternal;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Log;
use Throwable;

class MitraEksternalController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $perPage = $request->query('per_page', 10);

        // Ambil data Mitra dan AKD terkait
        $mitras = MitraEksternal::with('alatKelengkapanDewan:id,nama') // Eager load
            ->orderBy('nama_mitra')
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString();

        // Ambil SEMUA AKD untuk dropdown di modal
        $alatKelengkapanDewans = AlatKelengkapanDewan::orderBy('nama')->get(['id', 'nama']);

        return Inertia::render('Admin/Mitra/Index', [
            'mitras' => $mitras,
            'alatKelengkapanDewans' => $alatKelengkapanDewans,
            'filters' => $request->only(['per_page']),
        ]);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_mitra' => ['required', 'string', 'max:255', 'unique:mitra_eksternals,nama_mitra'],
            'kontak' => ['required', 'string', 'max:30', 'unique:mitra_eksternals,kontak'],
            'alat_kelengkapan_dewan_id' => ['required', 'exists:alat_kelengkapan_dewans,id'],
        ], [
            'nama_mitra.required' => 'Nama mitra wajib diisi.',
            'nama_mitra.unique' => 'Nama mitra sudah terdaftar.',
            'kontak.required' => 'Kontak wajib diisi.',
            'kontak.unique' => 'Kontak sudah terdaftar.',
            'alat_kelengkapan_dewan_id.required' => 'AKD terkait wajib dipilih.',
        ]);

        MitraEksternal::create($validated);

        return redirect()->intended(route('mitra.index'))->with('success', 'Mitra baru berhasil ditambahkan.');
    }

    public function update(Request $request, string $id)
    {
        $mitra = MitraEksternal::findOrFail($id);

        $validated = $request->validate([
            'nama_mitra' => ['required', 'string', 'max:255', Rule::unique('mitra_eksternals')->ignore($mitra->id)],
            'kontak' => [ 'string', 'max:30', Rule::unique('mitra_eksternals')->ignore($mitra->id)], 
            'alat_kelengkapan_dewan_id' => ['required', 'exists:alat_kelengkapan_dewans,id'],
        ],[
            'nama_mitra.required' => 'Nama mitra wajib diisi.',
            'nama_mitra.unique' => 'Nama mitra sudah terdaftar.',
            'kontak.unique' => 'Kontak sudah terdaftar.',
            'alat_kelengkapan_dewan_id.required' => 'AKD terkait wajib dipilih.',
        ]);

        $mitra->update($validated);

        return redirect()->intended(route('mitra.index'))->with('success', 'Mitra baru berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $mitra = MitraEksternal::findOrFail($id);
            $mitraNama = $mitra->nama;
            $mitra->delete();

            return redirect()->intended(route('mitra.index'))->with('success', "Mitra '$mitraNama' berhasil dihapus.");
        } catch (Throwable $e) {
            Log::error('Gagal hapus Mitra: ' . $e->getMessage());
            return back()->with('error', 'Gagal menghapus. Pastikan mitra tidak terkait dengan data rapat.');
        }
    }
}

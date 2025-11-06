<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use App\Models\AnggotaDewan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Log;
use Throwable;

class AnggotaDewanController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $perPage = $request->query('per_page', 10);

        $anggotas = AnggotaDewan::with('alatKelengkapanDewan:id,nama') // Ganti relasi
            ->orderByRaw("CASE 
                WHEN posisi = 'Ketua' THEN 1 
                WHEN posisi = 'Wakil Ketua' THEN 2 
                WHEN posisi = 'Anggota' THEN 3 
                END")
            ->orderBy('nama')
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString();

        $alatKelengkapanDewans = AlatKelengkapanDewan::orderBy('nama')->get(['id', 'nama']);

        return Inertia::render('Admin/Anggota-Dewan/Index', [ // <-- Path ke file React
            'anggotas' => $anggotas, // Ganti nama prop
            'alatKelengkapanDewans' => $alatKelengkapanDewans,
            'filters' => $request->only(['per_page']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validate = $request->validate(
            [
                'nama' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:anggota_dewans,email'],
                'kontak' => ['required', 'string', 'max:30', 'unique:anggota_dewans,kontak'],
                'alat_kelengkapan_dewan_id' => ['required', 'exists:alat_kelengkapan_dewans,id'], // Ganti nama tabel/kolom
                'posisi' => ['required', 'string', Rule::in(['Ketua', 'Wakil Ketua', 'Anggota'])]
            ],
            [
                'nama.required' => 'Nama wajib diisi.',
                'email.required' => 'Email wajib diisi.',
                'email.unique' => 'Email sudah terdaftar.',
                'kontak.required' => 'Kontak wajib diisi.',
                'kontak.unique' => 'Kontak sudah terdaftar.',
                'alat_kelengkapan_dewan_id.required' => 'AKD wajib dipilih.',
                'alat_kelengkapan_dewan_id.exists' => 'AKD tidak valid.',
                'posisi.required' => 'Posisi wajib diisi.',
                'posisi.in' => 'Posisi tidak valid.',
            ]
        );

        AnggotaDewan::create($validate); // Ganti nama model

        return redirect()->intended(route('anggota.index'))->with('success', 'Anggota Dewan baru berhasil ditambahkan.');
    }

    /**
     * Display the specified resource.
     */

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $anggota = AnggotaDewan::findOrFail($id); // Ganti nama model

        $validate = $request->validate(
            [
                'nama' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', Rule::unique('anggota_dewans')->ignore($anggota->id)],
                'kontak' => ['required', 'string', 'max:30', Rule::unique('anggota_dewans')->ignore($anggota->id)],

                'alat_kelengkapan_dewan_id' => ['required', 'exists:alat_kelengkapan_dewans,id'],
                'posisi' => ['required', 'string', Rule::in(['Ketua', 'Wakil Ketua', 'Anggota'])]
            ],
            [
                'nama.required' => 'Nama wajib diisi.',
                'email.required' => 'Email wajib diisi.',
                'email.unique' => 'Email sudah terdaftar.',
                'kontak.required' => 'Kontak wajib diisi.',
                'kontak.unique' => 'Kontak sudah terdaftar.',
                'alat_kelengkapan_dewan_id.required' => 'AKD wajib dipilih.',
                'alat_kelengkapan_dewan_id.exists' => 'AKD tidak valid.',
                'posisi.required' => 'Posisi wajib diisi.',
                'posisi.in' => 'Posisi tidak valid.',
            ]
        );

        $anggota->update($validate);

        return redirect()->intended(route('anggota.index'))->with('success', 'Anggota Dewan berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $anggota = AnggotaDewan::findOrFail($id); // Ganti nama model
            $anggotaNama = $anggota->nama;
            $anggota->delete();

            return redirect()->intended(route('anggota.index'))->with('success', "Anggota Dewan '$anggotaNama' berhasil dihapus.");
        } catch (Throwable $e) {
            Log::error('Gagal hapus Anggota Dewan: ' . $e->getMessage());
            return back()->with('error', 'Gagal menghapus. Pastikan anggota dewan tidak terkait dengan data rapat.');
        }
    }
}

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
        // 1. Ambil Params
        $perPage = $request->query('per_page', 10);
        $search = $request->query('search');
        $akdId = $request->query('akd_id');
        $posisi = $request->query('posisi');
        $sortField = $request->query('sort_field', 'nama');
        $sortDirection = $request->query('sort_direction', 'asc');

        // Validasi sort field
        $allowedSorts = ['nama', 'kontak', 'posisi', 'created_at'];
        if (!in_array($sortField, $allowedSorts))
            $sortField = 'nama';

        // 2. Query Builder
        $query = AnggotaDewan::query()->with('alatKelengkapanDewan:id,nama');

        // 3. Pencarian (Nama, Email, Kontak)
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('kontak', 'like', "%{$search}%");
            });
        }

        // 4. Filters
        if ($akdId) {
            $query->where('alat_kelengkapan_dewan_id', $akdId);
        }
        if ($posisi) {
            $query->where('posisi', $posisi);
        }

        // 5. Sorting
        // Jika sort by posisi, bisa gunakan custom order atau string order biasa
        // Disini pakai string order biasa agar konsisten dengan panah tabel
        $anggotas = $query->orderBy($sortField, $sortDirection)
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString();

        $alatKelengkapanDewans = AlatKelengkapanDewan::orderBy('nama')->get(['id', 'nama']);

        return Inertia::render('Admin/Anggota-Dewan/Index', [
            'anggotas' => $anggotas,
            'alatKelengkapanDewans' => $alatKelengkapanDewans,
            'filters' => $request->only(['search', 'akd_id', 'posisi', 'per_page', 'sort_field', 'sort_direction']),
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

<?php

namespace App\Http\Controllers;

use App\Models\AlatKelengkapanDewan;
use App\Models\UnitKerja;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Log;
use PhpParser\Node\Stmt\TryCatch;
use Throwable;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $perPage = $request->query('per_page', 10);

        $users = User::latest()
            ->with('alatKelengkapanDewan:id,nama')
            ->orderBy('role', 'desc')
            ->paginate($perPage)
            ->onEachSide(3)
            ->withQueryString();


        $alatKelengkapanDewans = AlatKelengkapanDewan::get(['id', 'nama']);

        return Inertia::render('Admin/Pengguna/Index', [ // <-- Path ke file React
            'users' => $users,
            'alatKelengkapanDewans' => $alatKelengkapanDewans,
            'filters' => $request->only(['per_page']),
        ]);
    }

    public function store(Request $request)
    {
        // 1) Validasi
        $validated = $request->validate(
            [
                'namee' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'phone' => ['required', 'string', 'max:30'],
                'nip' => ['required', 'string', 'max:50', 'unique:users,nip'],
                'role' => ['required', Rule::in(['admin', 'notulis'])],
                'alat_kelengkapan_dewan_id' => ['required_if:role,notulis', 'nullable', 'exists:alat_kelengkapan_dewans,id'],
                'password' => ['required', 'string', 'min:8', 'confirmed'],
                'password_confirmation' => ['required', 'string'],
            ],
            [
                'alat_kelengkapan_dewan_id.required_if' => 'Alat kelengkapan dewan wajib diisi jika role adalah Notulis.',
                'namee.required' => 'Nama wajib diisi',
                'email.required' => 'Email wajib diisi',
                'email.unique' => 'Email sudah terdaftar',
                'nip.required' => 'NIP wajib diisi',
                'nip.unique' => 'NIP sudah terdaftar',
                'role.required' => 'Role wajib diisi',
                'role.in' => 'Role tidak valid',
                'password.min' => 'Password minimal 8 karakter',
                'password.confirmed' => 'password dan konfirmasi password tidak sama',
                'phone.required' => 'No. HP wajib diisi',

            ]
        );

        // 2) Buat user
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'nip' => $validated['nip'],
            'role' => $validated['role'],
            'alat_kelengkapan_dewan_id' => $validated['role'] === 'notulis' ? $validated['alat_kelengkapan_dewan_id'] : null,
            'password' => Hash::make($validated['password']),
            'is_active' => $request->boolean('active'),
        ]);

        return redirect()->intended(route('pengguna.index'))->with('success', 'Pengguna baru berhasil ditambahkan');
    }

    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        // dd($request->all());
        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:255'],
                'emaile' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
                'phone' => ['required', 'string', 'max:30'],
                'nip' => ['required', 'string', 'max:50', Rule::unique('users')->ignore($user->id)],
                'role' => ['required', Rule::in(['admin', 'notulis'])],
                'alat_kelengkapan_dewan_id' => ['required_if:role,notulis', 'nullable', 'exists:alat_kelengkapan_dewans,id'],
                'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            ],
            [
                'alat_kelengkapan_dewan_id.required_if' => 'Unit kerja wajib diisi jika role adalah Notulis.',
                'name.required' => 'Nama wajib diisi',
                'email.required' => 'Email wajib diisi',
                'email.unique' => 'Email sudah terdaftar',
                'nip.required' => 'NIP wajib diisi',
                'nip.unique' => 'NIP sudah terdaftar',
                'role.required' => 'Role wajib diisi',
                'role.in' => 'Role tidak valid',
                'password.min' => 'Password minimal 8 karakter',
                'password.confirmed' => 'password dan konfirmasi password tidak sama',
                'phone.required' => 'No. HP wajib diisi',

            ]
        );

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'nip' => $validated['nip'],
            'role' => $validated['role'],
            'alat_kelengkapan_dewan_id' => $validated['role'] === 'notulis' ? $validated['alat_kelengkapan_dewan_id'] : null,
            'is_active' => $request->boolean('active'),
        ];


        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return redirect()
            ->intended(route('pengguna.index'))
            ->with('success', 'Pengguna berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $user = User::findOrFail($id);
            $userName = $user->name;
            $user->delete();

            return redirect()
                ->route('pengguna.index')
                ->with('success', "Pengguna '$userName' berhasil dihapus.");
        } catch (Throwable $e) {
            Log::error('Gagal hapus pengguna: ' . $e->getMessage());
            return back()->with('error', 'Gagal menghapus pengguna. Pastikan tidak ada data yang terkait.');
        }
    }
}

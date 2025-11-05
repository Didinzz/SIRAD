<?php

namespace App\Http\Controllers;

use App\Models\UnitKerja;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $perPage = $request->query('per_page', 10);

        $users = User::latest()
            ->with('UnitKerja:id,nama')
            ->orderBy('role', 'desc')
            ->paginate($perPage)
            ->onEachSide(3)
            ->withQueryString();


        $unitKerjas = UnitKerja::get(['id', 'nama']);

        return Inertia::render('Admin/Pengguna/Index', [ // <-- Path ke file React
            'users' => $users,
            'unitKerjas' => $unitKerjas,
            'filters' => $request->only(['per_page']),
        ]);
    }

    public function store(Request $request){
        // 1) Validasi
        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'phone' => ['required', 'string', 'max:30'],
                'nip' => ['required', 'string', 'max:50', 'unique:users,nip'],
                'role' => ['required', Rule::in(['admin', 'notulis'])],
                'unit_kerja_id' => ['required_if:role,notulis', 'nullable', 'exists:unit_kerjas,id'],
                'password' => ['required', 'string', 'min:8', 'confirmed'],
                'password_confirmation' => ['required', 'string'],
            ],
            [
                'unit_kerja_id.required_if' => 'Unit kerja wajib diisi jika role adalah Notulis.',
                'name.required'=> 'Nama wajib diisi',
                'email.required'=> 'Email wajib diisi',
                'email.unique'=> 'Email sudah terdaftar',
                'nip.required'=> 'NIP wajib diisi',
                'nip.unique'=> 'NIP sudah terdaftar',
                'role.required'=> 'Role wajib diisi',
                'role.in'=> 'Role tidak valid',
                'password.min'=> 'Password minimal 8 karakter',
                'password.confirmed'=> 'password dan konfirmasi password tidak sama',
                'phone.required'=> 'No. HP wajib diisi',

            ]
        );

        // 2) Buat user
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'nip' => $validated['nip'],
            'role' => $validated['role'],
            'unit_kerja_id' => $validated['role'] === 'notulis' ? $validated['unit_kerja_id'] : null,
            'password' => Hash::make($validated['password']),
            'is_active' => $request->boolean('active'),
        ]);

        return redirect()->intended(route('pengguna.index'))->with('success','Pengguna baru berhasil ditambahkan');
    }

    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
                'phone' => ['required', 'string', 'max:30'],
                'nip' => ['required', 'string', 'max:50', Rule::unique('users')->ignore($user->id)],
                'role' => ['required', Rule::in(['admin', 'notulis'])],
                'unit_kerja_id' => ['required_if:role,notulis', 'nullable', 'exists:unit_kerjas,id'],
                'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            ],
            [
                'unit_kerja_id.required_if' => 'Unit kerja wajib diisi jika role adalah Notulis.',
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
            'unit_kerja_id' => $validated['role'] === 'notulis' ? $validated['unit_kerja_id'] : null,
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
        $user = User::findOrFail($id);
        $user->delete();

        return redirect()
            ->back()
            ->with('success', 'Pengguna berhasil dihapus.');
    }
}

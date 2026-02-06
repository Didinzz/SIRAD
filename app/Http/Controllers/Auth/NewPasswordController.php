<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class NewPasswordController extends Controller
{
    /**
     * Display the password reset view.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'email' => $request->email,
            'token' => $request->route('token'),
        ]);
    }

    /**
     * Handle an incoming new password request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        // 1. Validasi dengan Pesan Bahasa Indonesia
        $request->validate([
            'token' => 'required',
            'email' => 'required|email',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ], [
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
            'password.min' => 'Kata sandi minimal harus 8 karakter.',
        ]);

        // 2. Proses Reset Password
        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user) use ($request) {
                $user->forceFill([
                    'password' => Hash::make($request->password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            }
        );

        // 3. Jika SUKSES
        if ($status == Password::PASSWORD_RESET) {
            // Gunakan 'success' agar ditangkap oleh Toast di GuestLayout
            return redirect()->route('login')
                ->with('success', 'Kata sandi berhasil diperbarui! Silakan login.');
        }

        // 4. Jika GAGAL (Terjemahkan Error ke Indonesia)
        // Kita ubah status error bawaan Laravel menjadi pesan yang jelas
        $errorMessage = match ($status) {
            Password::INVALID_USER => "Kami tidak dapat menemukan pengguna dengan alamat email tersebut.",
            Password::INVALID_TOKEN => "Token reset password tidak valid atau sudah kadaluwarsa.",
            Password::RESET_THROTTLED => "Terlalu banyak percobaan. Harap tunggu beberapa saat.",
            default => "Gagal mereset kata sandi. Silakan coba lagi.",
        };

        // Lempar error validasi (ini akan memicu Toast Error di GuestLayout Anda)
        throw ValidationException::withMessages([
            'email' => [$errorMessage],
        ]);
    }
}
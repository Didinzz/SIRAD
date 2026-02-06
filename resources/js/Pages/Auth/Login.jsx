import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Modal from '@/Components/Modal';
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from "react-icons/fa";
import Spinner from '@/Components/Spinner';
// Hapus import toast dan Toaster jika tidak digunakan di sini

export default function Login({ status }) {
    // State UI
    const [forgotModalOpen, setForgotModalOpen] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);

    // --- FORM 1: LOGIN ---
    const loginForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    // --- FORM 2: LUPA PASSWORD ---
    const forgotForm = useForm({
        email: '',
    });

    // Reset password saat unmount
    useEffect(() => {
        return () => {
            loginForm.reset('password');
        };
    }, []);

    // Handle Login Submit
    const submitLogin = (e) => {
        e.preventDefault();
        loginForm.post(route('login'), {
            onFinish: () => loginForm.reset('password'),
        });
    };

    // Handle Forgot Password Submit
    const submitForgotPassword = (e) => {
        e.preventDefault();

        forgotForm.post(route('password.email'), {
            preserveScroll: true,
            onSuccess: () => {
                setForgotModalOpen(false);
                forgotForm.reset(); // Reset form setelah sukses
                // (Toast sukses ditangani oleh Layout global)
            },
            onError: (errors) => {
                // (Toast error ditangani oleh Layout global)
            }
        });
    };

    // Validasi Manual untuk Tombol Login
    const isLoginFormValid = loginForm.data.email.trim() !== '' && loginForm.data.password.trim() !== '';

    return (
        <GuestLayout>
            <Head title="Login" />

            {status && <div className="mb-4 font-medium text-sm text-green-600">{status}</div>}

            {/* --- FORM LOGIN --- */}
            <form id="loginForm" onSubmit={submitLogin}>

                {/* Email */}
                <div className="mb-6">
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={loginForm.data.email}
                        onChange={(e) => loginForm.setData('email', e.target.value)}
                        icon={<FaEnvelope className='text-gray-400' />}
                        placeholder="Masukkan email Anda"
                        autoComplete="username"
                        isFocused={true}
                        required
                    />
                    <InputError message={loginForm.errors.email} className="mt-2" />
                </div>

                {/* Password */}
                <div className="mb-6">
                    <InputLabel htmlFor="password" value="Kata Sandi" />
                    <div className="relative">
                        <TextInput
                            id="password"
                            type={passwordVisible ? 'text' : 'password'}
                            name="password"
                            value={loginForm.data.password}
                            onChange={(e) => loginForm.setData('password', e.target.value)}
                            icon={<FaLock className='text-gray-400' />}
                            placeholder="Masukkan kata sandi"
                            autoComplete="current-password"
                            required
                            className="pr-10" // Padding kanan agar tidak menabrak ikon mata
                        />
                        <button
                            type="button"
                            onClick={() => setPasswordVisible(!passwordVisible)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700"
                        >
                            {passwordVisible ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                    <InputError message={loginForm.errors.password} className="mt-2" />
                </div>

                {/* Remember Me & Forgot Password Link */}
                <div className="flex items-center justify-between mb-6">
                    <label className="flex items-center">
                        <Checkbox 
                            name="remember"
                            checked={loginForm.data.remember}
                            onChange={(e) => loginForm.setData('remember', e.target.checked)}
                        />
                        <span className="ml-2 text-sm text-gray-700">Ingat saya</span>
                    </label>

                    <button
                        type="button"
                        onClick={() => {
                            setForgotModalOpen(true);
                            forgotForm.clearErrors(); 
                            forgotForm.reset(); // Kosongkan input lama
                        }}
                        className="text-sm text-esirad hover:text-yellow-600 font-semibold underline decoration-dotted hover:decoration-solid"
                    >
                        Lupa kata sandi?
                    </button>
                </div>

                {/* Login Button */}
                <PrimaryButton
                    className="justify-center w-full"
                    disabled={loginForm.processing || !isLoginFormValid}
                >
                    {loginForm.processing ? (
                        <Spinner className='w-4 h-4 border-2' />
                    ) : (
                        'Masuk'
                    )}
                </PrimaryButton>
                <Link href={route('welcome')}> 
                    <p className='text-right mt-4 text-xs text-esirad hover:text-yellow-600 font-semibold underline decoration-dotted hover:decoration-solid'>Kembali ke halaman utama</p>
                </Link>
            </form>

            {/* --- MODAL LUPA PASSWORD --- */}
            <Modal show={forgotModalOpen} onClose={() => setForgotModalOpen(false)}>
                <form onSubmit={submitForgotPassword} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Lupa Kata Sandi?</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Jangan khawatir. Masukkan email Anda di bawah ini dan kami akan mengirimkan tautan untuk mereset kata sandi Anda.
                    </p>

                    <div className="mb-6">
                        <InputLabel htmlFor="forgotEmail" value="Email Terdaftar" />
                        <TextInput
                            id="forgotEmail"
                            type="email"
                            // Gunakan forgotForm
                            value={forgotForm.data.email}
                            onChange={(e) => forgotForm.setData('email', e.target.value)}
                            icon={<FaEnvelope className='text-gray-400' />}
                            className="mt-1 block w-full"
                            placeholder="contoh@email.com"
                            required
                            isFocused={forgotModalOpen} // Fokus otomatis saat modal buka
                        />
                        <InputError message={forgotForm.errors.email} className="mt-2" />
                    </div>

                    <div className="flex gap-3 justify-end">
                        <button
                            type="button"
                            onClick={() => setForgotModalOpen(false)}
                            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors"
                            disabled={forgotForm.processing}
                        >
                            Batal
                        </button>

                        <PrimaryButton
                            type="submit"
                            // Disabled jika kosong ATAU sedang processing
                            disabled={forgotForm.processing || !forgotForm.data.email}
                            className="px-4 py-2"
                        >
                            {/* --- LOADING SPINNER DI SINI --- */}
                            {forgotForm.processing ? (
                                <div className="flex items-center gap-2">
                                    <Spinner className="w-3 h-3 border-2" />
                                </div>
                            ) : (
                                'Kirim'
                            )}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

        </GuestLayout>
    );
}
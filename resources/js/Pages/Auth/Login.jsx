import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Modal from '@/Components/Modal'; // Komponen Modal bawaan Breeze
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from "react-icons/fa";

import toast, { Toaster } from 'react-hot-toast';
import Spinner from '@/Components/Spinner';

export default function Login({ status }) {
    // State untuk modal & password toggle
    const [forgotModalOpen, setForgotModalOpen] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);

    // Hook 'useForm' dari Inertia. Ini SANGAT PENTING.
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        // Reset password error saat komponen di-unmount
        return () => {
            reset('password');
        };
    }, []);

    useEffect(() => {
     if(errors.email) {
         toast.error(errors.email);
     }
    }, [errors]);

    // Fungsi submit form
    const submit = (e) => {
        e.preventDefault();
        post(route('login.store')); // Kirim ke route 'login.store'
    };

    // Fungsi submit Lupa Password (Contoh)
    const submitForgotPassword = (e) => {
        e.preventDefault();
        // Anda perlu membuat logika/route untuk ini
        alert('Mengirim tautan reset... (logika belum dibuat)');
        setForgotModalOpen(false);
    };

    const isFormValid = data.email.trim() !== '' && data.password.trim() !== '';

    return (
        <GuestLayout>
            <Head title="Login" />

            {/* Alert/Status (jika ada, misal dari reset password) */}
            {status && <div className="mb-4 font-medium text-sm text-green-600">{status}</div>}

            <form id="loginForm" onSubmit={submit}>
                {/* Email Field */}
                <div className="mb-6">
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        icon={<FaEnvelope className='text-gray-400' />}
                        placeholder="Masukkan email Anda"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    {/* Error akan muncul di atas, atau Anda bisa letakkan di sini: */}
                    {/* <InputError message={errors.email} className="mt-2" /> */}
                </div>

                {/* Password Field */}
                <div className="mb-6">
                    <InputLabel htmlFor="password" value="Kata Sandi" />
                    <div className="relative">
                        <TextInput
                            id="password"
                            type={passwordVisible ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            icon={<FaLock className='text-gray-400' />} // <-- Kirim ikon
                            placeholder="Masukkan kata sandi"
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                            required
                        />
                        {/* Tombol Toggle Password */}
                        <button
                            type="button"
                            onClick={() => setPasswordVisible(!passwordVisible)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            aria-label={passwordVisible ? 'Sembunyikan' : 'Tampilkan'}>
                            {passwordVisible ?
                                <FaEyeSlash className='text-gray-400' /> :
                                <FaEye className='text-gray-400' />
                            }
                        </button>
                    </div>
                </div>

                {/* Remember Me & Lupa Password */}
                <div className="flex items-center justify-between mb-6">
                    <label className="flex items-center">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />
                        <span className="ml-2 text-sm text-gray-700">Ingat saya</span>
                    </label>

                    <button
                        type="button"
                        onClick={() => setForgotModalOpen(true)}
                        className="link-primary text-sm text-esirad hover:text-esirad-dark"
                    >
                        Lupa kata sandi?
                    </button>
                </div>

                {/* Submit Button */}
                <PrimaryButton className="justify-center w-full" disabled={processing || !isFormValid}>
                    {processing ? (
                       <Spinner className='w-4 h-4 border-2' />
                    ) : (
                        'Masuk'
                    )}
                </PrimaryButton>
            </form>

            {/* Modal Lupa Password */}
            <Modal show={forgotModalOpen} onClose={() => setForgotModalOpen(false)}>
                <form id="forgotForm" onSubmit={submitForgotPassword} className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Lupa Kata Sandi</h3>
                    <p className="text-gray-600 mb-6">Masukkan email Anda untuk menerima tautan reset kata sandi.</p>

                    <div className="mb-4">
                        <InputLabel htmlFor="forgotEmail" value="Email" />
                        <TextInput
                            id="forgotEmail"
                            type="email"
                            icon={<FaEnvelope className='text-gray-400' />}
                            className="mt-1 block w-full"
                            placeholder="Masukkan email Anda"
                            required
                        />
                    </div>

                    <div className="flex space-x-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setForgotModalOpen(false)}
                            className="flex-1 h-12 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
                        >
                            Batal
                        </button>
                        <PrimaryButton type="submit" className="flex-1 justify-center w-full">
                            Kirim Tautan
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

        </GuestLayout>
    );
}
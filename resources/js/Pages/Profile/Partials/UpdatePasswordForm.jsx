import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import Spinner from '@/Components/Spinner';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react'; // Tambah useState
import toast from 'react-hot-toast';
import {
    FaKey, FaLock,
    FaEye, FaEyeSlash, FaCheck, FaXmark
} from 'react-icons/fa6';
import { FaShieldAlt } from 'react-icons/fa';

export default function UpdatePasswordForm({ className = '' }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    // State untuk toggle visibilitas password
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const { data, setData, errors, put, reset, processing } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                toast.success('Keamanan diperbarui! Kata sandi berhasil diubah.');
            },
            onError: (err) => {
                const errorMessages = Object.values(err);

                if (err.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current.focus();
                }
                if (err.current_password) {
                    reset('current_password');
                    currentPasswordInput.current.focus();
                }
            },
        });
    };

    // Validasi Frontend
    const isFormValid =
        data.current_password !== '' &&
        data.password !== '' &&
        data.password_confirmation !== '' &&
        data.password === data.password_confirmation;

    // Cek kecocokan password secara real-time untuk UI
    const isMatch = data.password && data.password_confirmation && data.password === data.password_confirmation;
    const isMismatch = data.password && data.password_confirmation && data.password !== data.password_confirmation;

    // Style Input (Padding Kiri 56px, Padding Kanan 48px untuk tombol mata)
    const inputClasses = "mt-1 block w-full rounded-2xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 shadow-sm transition-all duration-300 py-3 pl-14 pr-12";

    return (
        <section className={className}>
            <header className="mb-8">
                <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg">
                        <FaShieldAlt size={20} />
                    </div>
                    Keamanan Akun
                </h2>
                <p className="mt-2 text-sm text-gray-500 font-medium font-sans leading-relaxed">
                    Perbarui kata sandi Anda secara berkala untuk menjaga keamanan data pribadi. Gunakan kombinasi yang kuat.
                </p>
            </header>

            <form onSubmit={updatePassword} className="space-y-6">

                {/* Kata Sandi Saat Ini */}
                <div>
                    <InputLabel htmlFor="current_password" value="Kata Sandi Saat Ini" className="font-bold text-gray-700 ml-1 mb-2" />
                    <div className="relative group">
                        {/* ICON KIRI */}
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors z-10 pointer-events-none">
                            <FaKey size={16} />
                        </div>

                        <TextInput
                            id="current_password"
                            ref={currentPasswordInput}
                            value={data.current_password}
                            onChange={(e) => setData('current_password', e.target.value)}
                            type={showCurrent ? "text" : "password"} // Toggle Type
                            className={inputClasses}
                            autoComplete="current-password"
                            placeholder="Masukkan sandi lama..."
                        />

                        {/* TOMBOL MATA (KANAN) */}
                        <button
                            type="button"
                            onClick={() => setShowCurrent(!showCurrent)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                        >
                            {showCurrent ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                        </button>
                    </div>
                    <InputError message={errors.current_password} className="mt-2 ml-1" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Kata Sandi Baru */}
                    <div>
                        <InputLabel htmlFor="password" value="Kata Sandi Baru" className="font-bold text-gray-700 ml-1 mb-2" />
                        <div className="relative group">
                            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors z-10 pointer-events-none">
                                <FaLock size={16} />
                            </div>
                            <TextInput
                                id="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                type={showNew ? "text" : "password"}
                                className={inputClasses}
                                autoComplete="new-password"
                                placeholder="Minimal 8 karakter"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNew(!showNew)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                            >
                                {showNew ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                            </button>
                        </div>
                        <InputError message={errors.password} className="mt-2 ml-1" />
                    </div>

                    {/* Konfirmasi Kata Sandi Baru */}
                    <div>
                        <InputLabel htmlFor="password_confirmation" value="Konfirmasi Sandi Baru" className="font-bold text-gray-700 ml-1 mb-2" />
                        <div className="relative group">
                            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors z-10 pointer-events-none">
                                <FaLock size={16} />
                            </div>
                            <TextInput
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className={inputClasses}
                                autoComplete="new-password"
                                placeholder="Ulangi sandi baru"
                                type = "password"
                            />
                        </div>

                        {/* PESAN VALIDASI REAL-TIME */}
                        {isMatch && (
                            <div className="mt-2 flex items-center gap-2 text-xs font-bold text-green-600 ml-1">
                                <FaCheck /> Password cocok.
                            </div>
                        )}
                        {isMismatch && (
                            <div className="mt-2 flex items-center gap-2 text-xs font-bold text-red-500 ml-1">
                                <FaXmark /> Password tidak sama.
                            </div>
                        )}

                        <InputError message={errors.password_confirmation} className="mt-2 ml-1" />
                    </div>
                </div>

                <div className="flex items-center pt-4">
                    <PrimaryButton
                        disabled={processing || !isFormValid}
                        className="bg-yellow-400 hover:bg-yellow-500 text-black font-black py-4 px-10 rounded-2xl tracking-widest transition-all shadow-lg shadow-yellow-100 active:scale-95 disabled:opacity-50 border-none disabled:cursor-not-allowed"
                    >
                        {processing ? <Spinner text='Memperbarui...' /> : 'Perbarui Kata Sandi'}
                    </PrimaryButton>
                </div>
            </form>
        </section>
    );
}
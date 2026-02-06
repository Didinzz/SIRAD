import { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Spinner from '@/Components/Spinner';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaKey } from 'react-icons/fa';

export default function ResetPassword({ token, email }) {
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

    const [matchError, setMatchError] = useState('');

    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
        };
    }, []);

    useEffect(() => {
        if (!data.password_confirmation) {
            setMatchError('');
            return;
        }

        const timeoutId = setTimeout(() => {
            if (data.password !== data.password_confirmation) {
                setMatchError('Konfirmasi kata sandi tidak cocok.');
            } else {
                setMatchError(''); // Cocok, hapus error
            }
        }, 100); // Tunggu 500ms setelah user berhenti mengetik

        return () => clearTimeout(timeoutId);

    }, [data.password, data.password_confirmation]);

    const submit = (e) => {
        e.preventDefault();
        if (matchError) return; // Cegah submit jika masih ada error lokal
        post(route('password.store'));
    };

    const isFormValid =
        data.email &&
        data.password &&
        data.password_confirmation &&
        !matchError;

    return (
        <GuestLayout>
            <Head title="Reset Password" />

            <form onSubmit={submit}>
                {/* Email (Readonly) */}
                <div className="mb-4">
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        icon={<FaEnvelope className='text-gray-400' />}
                        className="mt-1 block w-full bg-gray-50 text-gray-500 cursor-not-allowed"
                        autoComplete="username"
                        readOnly
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                {/* Password Baru */}
                <div className="mb-4">
                    <InputLabel htmlFor="password" value="Kata Sandi Baru" />
                    <div className="relative">
                        <TextInput
                            id="password"
                            type={passwordVisible ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            icon={<FaLock className='text-gray-400' />}
                            className="mt-1 block w-full pr-10"
                            autoComplete="new-password"
                            isFocused={true}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Minimal 8 karakter"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setPasswordVisible(!passwordVisible)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700"
                            tabIndex="-1"
                        >
                            {passwordVisible ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                    <InputError message={errors.password} className="mt-2" />
                </div>

                {/* Konfirmasi Password */}
                <div className="mb-6">
                    <InputLabel htmlFor="password_confirmation" value="Konfirmasi Kata Sandi" />
                    <div className="relative">
                        <TextInput
                            id="password_confirmation"
                            type={confirmPasswordVisible ? 'text' : 'password'}
                            name="password_confirmation"
                            value={data.password_confirmation}
                            icon={<FaKey className='text-gray-400' />}
                            className={`mt-1 block w-full pr-10 transition-colors duration-200 ${matchError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' :
                                (data.password_confirmation && !matchError ? 'border-green-500 focus:border-green-500 focus:ring-green-500' : '')
                                }`}
                            autoComplete="new-password"
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Ulangi kata sandi baru"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700"
                            tabIndex="-1"
                        >
                            {confirmPasswordVisible ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    {/* Pesan Error Realtime */}
                    {matchError && (
                        <p className="text-sm text-red-600 mt-2 animate-pulse">
                            {matchError}
                        </p>
                    )}

                    {/* Pesan Error dari Server (Laravel) */}
                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <div className="flex items-center justify-end mt-4">
                    <PrimaryButton
                        className="w-full justify-center"
                        disabled={processing || !isFormValid}
                    >
                        {processing ? (
                            <div className="flex items-center gap-2">
                                <Spinner className="w-4 h-4 border-2" />
                            </div>
                        ) : (
                            'Reset Kata Sandi'
                        )}
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
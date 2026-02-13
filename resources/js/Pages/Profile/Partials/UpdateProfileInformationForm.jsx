import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import Spinner from '@/Components/Spinner';
import TextInput from '@/Components/TextInput';
import { useForm, usePage } from '@inertiajs/react';
import toast from 'react-hot-toast';
import { FaUser, FaEnvelope, FaAddressCard } from 'react-icons/fa6';

export default function UpdateProfileInformation({ mustVerifyEmail, status, className = '' }) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing } = useForm({
        name: user.name,
        email: user.email,
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            onError: () => toast.error('Gagal memperbarui profil.'),
            preserveScroll: true,
        });
    };

    // PERBAIKAN: Menggunakan 'pl-14' (Padding Left 56px) agar teks tidak menabrak ikon
    const inputClasses = "mt-1 block w-full rounded-2xl border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 shadow-sm transition-all duration-300 py-3 pl-14";

    return (
        <section className={className}>
            <header className="mb-8">
                <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg">
                        <FaAddressCard size={20} />
                    </div>
                    Informasi Profil
                </h2>
                <p className="mt-2 text-sm text-gray-500 font-medium font-sans leading-relaxed">
                    Perbarui nama tampilan dan alamat email Anda untuk memastikan informasi akun tetap akurat.
                </p>
            </header>

            <form onSubmit={submit} className="space-y-6">

                {/* Nama Lengkap */}
                <div>
                    <InputLabel htmlFor="name" value="Nama Lengkap" className="font-bold text-gray-700 ml-1 mb-2" />
                    <div className="relative group">
                        {/* ICON: Position Absolute */}
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors z-10 pointer-events-none">
                            <FaUser size={18} />
                        </div>

                        {/* INPUT: Padding Left disesuaikan */}
                        <TextInput
                            id="name"
                            className={inputClasses}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            isFocused
                            placeholder="Masukkan nama lengkap Anda"
                        />
                    </div>
                    <InputError className="mt-2 ml-1" message={errors.name} />
                </div>

                {/* Alamat Email */}
                <div>
                    <InputLabel htmlFor="email" value="Alamat Email" className="font-bold text-gray-700 ml-1 mb-2" />
                    <div className="relative group">
                        {/* ICON */}
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-500 transition-colors z-10 pointer-events-none">
                            <FaEnvelope size={18} />
                        </div>

                        {/* INPUT */}
                        <TextInput
                            id="email"
                            type="email"
                            className={inputClasses}
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            placeholder="contoh@email.com"
                        />
                    </div>
                    <InputError className="mt-2 ml-1" message={errors.email} />
                </div>

                {/* Tombol Simpan */}
                <div className="flex items-center pt-4">
                    <PrimaryButton
                        disabled={processing}
                        className="bg-yellow-400 hover:bg-yellow-500 text-black font-black py-3 px-7 rounded-2xl tracking-widest transition-all shadow-lg shadow-yellow-100 active:scale-95 disabled:opacity-50 border-none disabled:cursor-not-allowed"
                    >
                        {processing ? (
                            <div className="flex items-center gap-2">
                                <Spinner text='Menyimpan...' />
                            </div>
                        ) : 'Simpan Perubahan'}
                    </PrimaryButton>
                </div>
            </form>
        </section>
    );
}
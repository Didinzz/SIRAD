import AuthenticatedLayout from '@/Layouts/DashboardLayout';
import { Head, usePage } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import { Toaster } from 'react-hot-toast';
import { FaUserCircle, FaShieldAlt, FaUserTimes } from 'react-icons/fa';
import Reveal from '@/Components/Reveal'; // Import komponen Reveal Anda

export default function Edit({ mustVerifyEmail, status }) {
    const user = usePage().props.auth.user;
    const breadcrumbs = [
        { label: 'Pengaturan Profil', url: null }
    ];

    return (
        <AuthenticatedLayout
            breadcrumbs={breadcrumbs}
            header={
                <Reveal mode="fade-right">
                    <h2 className="text-2xl font-black leading-tight text-gray-800 tracking-tighter">
                        Pengaturan Profil
                    </h2>
                </Reveal>
            }
        >
            <Head title="Profile Settings" />
            <Toaster position="top-right" reverseOrder={false} />

            <div className="py-12 bg-gray-50/50 min-h-screen">
                <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">

                    {/* Header Profil Visual */}
                    <Reveal mode="fade-up">
                        <div className="bg-white p-8 shadow-sm rounded-[32px] border border-gray-100 flex flex-col md:flex-row items-center gap-6">
                            <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-3xl flex items-center justify-center text-white text-4xl font-black shadow-lg shadow-yellow-200">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="text-2xl font-bold text-gray-900 leading-none">{user.name}</h3>
                                <p className="text-gray-500 mt-2 font-medium">{user.email}</p>
                                <span className="inline-flex mt-3 px-3 py-1 bg-yellow-50 border border-yellow-100 text-yellow-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                                    Akun Terverifikasi
                                </span>
                            </div>
                        </div>
                    </Reveal>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Sidebar Informasi - Animasi fade-right */}
                        <div className="lg:col-span-1 space-y-4">
                            <Reveal mode="fade-right" delay={200}>
                                <div className="sticky top-8">
                                    <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Navigasi Pengaturan</h4>
                                    <nav className="space-y-2">
                                        <a href="#info" className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-yellow-400 transition-all font-bold text-gray-700">
                                            <FaUserCircle className="text-yellow-500" /> Informasi Profil
                                        </a>
                                        <a href="#password" className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-yellow-400 transition-all font-bold text-gray-700">
                                            <FaShieldAlt className="text-yellow-500" /> Keamanan Sandi
                                        </a>
                                        <a href="#danger" className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100 shadow-sm hover:border-red-400 transition-all font-bold text-red-700">
                                            <FaUserTimes /> Hapus Akun
                                        </a>
                                    </nav>
                                </div>
                            </Reveal>
                        </div>

                        {/* Form Area - Animasi Staggered menggunakan Reveal */}
                        <div className="lg:col-span-2 space-y-8">

                            <Reveal mode="fade-up" delay={300}>
                                <div id="info" className="bg-white p-8 shadow-sm rounded-[32px] border border-gray-100 transition-all hover:shadow-md">
                                    <UpdateProfileInformationForm
                                        mustVerifyEmail={mustVerifyEmail}
                                        status={status}
                                        className="max-w-xl"
                                    />
                                </div>
                            </Reveal>

                            <Reveal mode="fade-up" delay={400}>
                                <div id="password" className="bg-white p-8 shadow-sm rounded-[32px] border border-gray-100 transition-all hover:shadow-md">
                                    <UpdatePasswordForm className="max-w-xl" />
                                </div>
                            </Reveal>

                            <Reveal mode="fade-up" delay={500}>
                                <div id="danger" className="bg-white p-8 shadow-sm rounded-[32px] border border-red-100 bg-red-50/20 transition-all hover:shadow-md">
                                    <DeleteUserForm className="max-w-xl" />
                                </div>
                            </Reveal>

                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
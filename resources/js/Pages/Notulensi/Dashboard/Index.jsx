import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import NotulisStats from './Partials/NotulisStats';
import DeadlineWarning from './Partials/DeadlineWarning';
import RapatSayaTable from './Partials/RapatSayaTable';
import UploadProgress from './Partials/UploadProgress';
import CustomHeader from '@/Components/CustomHeader'; // Gunakan header yang sudah kita buat
import Reveal from '@/Components/Reveal';
import { FaCalendarCheck } from 'react-icons/fa6';

export default function NotulisDashboard({ auth, stats, rapatSaya, rapatMendesak, rapatTerbaru }) {
    const [currentDate, setCurrentDate] = useState('');
    const [selectedRapat, setSelectedRapat] = useState(null);

    useEffect(() => {
        const now = new Date();
        setCurrentDate(now.toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        }));

        if (rapatSaya.length > 0 && !selectedRapat) {
            setSelectedRapat(rapatSaya[0]);
        }
    }, [rapatSaya]);

    const handleRapatSelect = (rapat) => {
        setSelectedRapat(rapat);
        // Scroll halus ke area progress di mobile
        if (window.innerWidth < 1024) {
            document.getElementById('progress-section')?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <DashboardLayout user={auth.user} header={null}>
            <Head title="Dashboard Notulis" />

            <main className="max-w-7xl mx-auto pb-12 pt-6 px-4 sm:px-6 lg:px-8">
                {/* 1. Header Section */}
                <div className="mb-12">
                    <CustomHeader auth={auth} currentDate={currentDate} />
                </div>

                {/* 2. Stats Section (Overlap Header) */}
                <Reveal mode="fade-up" delay={300} className="relative -mt-24 z-10 mb-10">
                    <NotulisStats stats={stats} />
                </Reveal>
                {/* 4. Main Content Grid */}
                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* KOLOM KIRI (7/12) - Fokus Utama: Daftar Penugasan */}
                    <div className="lg:col-span-8 space-y-6">
                        <Reveal mode="fade-right">
                            <DeadlineWarning rapatMendesak={rapatMendesak} />
                        </Reveal>

                        <Reveal mode="fade-up" delay={200}>
                            <RapatSayaTable
                                rapatList={rapatSaya}
                                selectedId={selectedRapat?.id}
                                onSelect={handleRapatSelect}
                            />
                        </Reveal>
                    </div>

                    {/* KOLOM KANAN (5/12) - Sidebar: Progress & Penugasan Baru */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Progress Upload Card */}
                        <Reveal mode="fade-left" delay={400}>
                            {selectedRapat ? (
                                <UploadProgress rapat={selectedRapat} />
                            ) : (
                                <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-8 text-center">
                                    <p className="text-gray-400 text-sm font-medium">Pilih rapat di tabel untuk melihat progres</p>
                                </div>
                            )}
                        </Reveal>

                        {/* Penugasan Baru Card (Sekarang di samping kanan) */}
                        <Reveal mode="fade-left" delay={600}>
                            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                                    <h3 className="font-bold text-gray-900 text-sm">Penugasan Baru</h3>
                                    <span className="bg-yellow-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">New</span>
                                </div>
                                <div className="p-2 space-y-1">
                                    {rapatTerbaru.length > 0 ? (
                                        rapatTerbaru.slice(0, 3).map(rapat => (
                                            <button
                                                key={rapat.id}
                                                onClick={() => handleRapatSelect(rapat)}
                                                className={`w-full text-left p-3 rounded-xl transition-all ${selectedRapat?.id === rapat.id
                                                        ? 'bg-yellow-50 border-yellow-200 shadow-sm'
                                                        : 'hover:bg-gray-50 border-transparent'
                                                    } border`}
                                            >
                                                <p className="font-bold text-gray-800 text-xs line-clamp-1">{rapat.title}</p>
                                                <p className="text-[9px] text-gray-400 mt-1 uppercase font-semibold">
                                                    {new Date(rapat.start_at).toLocaleDateString('id-ID')}
                                                </p>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="p-4 text-center text-xs text-gray-400">Belum ada penugasan baru</p>
                                    )}
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </main>
        </DashboardLayout>
    );
}
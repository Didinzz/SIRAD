import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import NotulisStats from './Partials/NotulisStats';
import DeadlineWarning from './Partials/DeadlineWarning';
import RapatSayaTable from './Partials/RapatSayaTable';
import UploadProgress from './Partials/UploadProgress';
import DashboardHeader from '@/Components/DashboardHeader';

export default function NotulisDashboard({
    auth,
    stats,
    rapatSaya,
    rapatMendesak,
    rapatTerbaru
}) {
    const [currentDate, setCurrentDate] = useState('');
    const [selectedRapat, setSelectedRapat] = useState(null);

    useEffect(() => {
        const now = new Date();
        setCurrentDate(now.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }));

        // Pilih rapat pertama untuk ditampilkan progress-nya
        if (rapatSaya.length > 0 && !selectedRapat) {
            setSelectedRapat(rapatSaya[0]);
        }
    }, [rapatSaya]);

    const handleQuickAction = (action) => {
        if (action.route) {
            router.visit(route(action.route));
        } else if (action.action === 'refresh') {
            router.reload();
        }
    };

    const handleRapatSelect = (rapat) => {
        setSelectedRapat(rapat);
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Notulis</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Selamat bekerja, <span className="font-semibold">{auth.user.name}</span> • {currentDate}
                    </p>
                </div>
            }
        >
            <Head title="Dashboard Notulis" />

            <main className="p-4 md:p-6">
                <div className="max-w-7xl mx-auto space-y-6">

                    <DashboardHeader userName={auth.user.name} currentDate={currentDate} />

                    {/* Stats Cards */}
                    <NotulisStats stats={stats} />

                    {/* Deadline Warning */}
                    <DeadlineWarning rapatMendesak={rapatMendesak} />

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Rapat Saya Table - 2/3 width */}
                        <div className="lg:col-span-2">
                            <RapatSayaTable rapatList={rapatSaya} />
                        </div>

                        {/* Upload Progress - 1/3 width */}
                        <div className="space-y-6">
                            {selectedRapat ? (
                                <UploadProgress rapat={selectedRapat} />
                            ) : (
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center">
                                    <p className="text-gray-500">Pilih rapat untuk melihat progress upload</p>
                                </div>
                            )}

                            {/* Rapat Terbaru Section */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Rapat Baru Ditugaskan</h3>
                                <div className="space-y-3">
                                    {rapatTerbaru.slice(0, 3).map(rapat => (
                                        <div
                                            key={rapat.id}
                                            onClick={() => handleRapatSelect(rapat)}
                                            className={`p-3 border rounded-lg cursor-pointer transition-all ${selectedRapat?.id === rapat.id
                                                ? 'border-yellow-500 bg-yellow-50'
                                                : 'border-gray-200 hover:border-yellow-300'
                                                }`}
                                        >
                                            <p className="font-semibold text-gray-900 text-sm">{rapat.title}</p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(rapat.start_at).toLocaleDateString('id-ID')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </main>
        </DashboardLayout>
    );
}
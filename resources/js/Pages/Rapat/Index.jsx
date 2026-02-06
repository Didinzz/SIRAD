// resources/js/Pages/Rapat/Index.jsx
import React, { useRef, useState, useCallback } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';

import CalendarToolbar from './Partials/CalendarToolbar';
import CalendarShell from './Partials/CalendarShell';
import EmptyHint from './Partials/EmptyHint';
import { useNormalizedEvents } from './Partials/Utils/Utils';
import ModalTambahRapat from './Partials/Components/ModalTambahRapat'; // Nama diperbarui

export default function RapatIndex({
    auth,
    meetings = [],
    canEditEvents = false,
    timeZone = 'Asia/Makassar',
    alatKelengkapanDewans = [],
    anggotaDewans = [],
    mitraEksternals = [],
    notulis = [],
}) {
    const calendarRef = useRef(null);
    const [title, setTitle] = useState('Kalender Rapat');
    const [viewName, setViewName] = useState('timeGridWeek');
    const [showTambahModal, setShowTambahModal] = useState(false);

    const events = useNormalizedEvents(meetings);
    const api = () => calendarRef.current?.getApi();

    const onPrev = () => api()?.prev();
    const onNext = () => api()?.next();
    const onToday = () => api()?.today();
    const onChangeView = (v) => { setViewName(v); api()?.changeView(v); };

    const onTitleChange = useCallback((newTitle, currentView) => {
        setTitle(newTitle);
        setViewName(currentView);
    }, []);

    return (
        <DashboardLayout
            user={auth.user}
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Jadwal Rapat</h2>}
        >
            <Head title="Jadwal Rapat" />

            <div className="py-6">
                <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
                    <CalendarToolbar
                        title={title}
                        currentView={viewName}
                        onPrev={onPrev}
                        onNext={onNext}
                        onToday={onToday}
                        onChangeView={onChangeView}
                        onAddClick={() => setShowTambahModal(true)}
                        canAddEvent={auth?.user?.role === 'admin'}
                    />

                    <CalendarShell
                        calendarRef={calendarRef}
                        timeZone={timeZone}
                        events={events}
                        // Kita tidak pakai prop 'editable' dari controller lagi
                        // Kita serahkan ke CalendarShell untuk cek auth.user.role
                        onTitleChange={onTitleChange}
                        auth={auth}
                        notulis={notulis}
                        alatKelengkapanDewans={alatKelengkapanDewans}
                        anggotaDewans={anggotaDewans}
                        mitraEksternals={mitraEksternals}
                    />

                    <EmptyHint show={!events.length} />
                </div>
            </div>

            {/* Modal Tambah Rapat - Nama diperbarui */}
            {(auth?.user?.role === 'admin') && (
                <ModalTambahRapat
                    show={showTambahModal}
                    onClose={() => setShowTambahModal(false)}
                    alatKelengkapanDewans={alatKelengkapanDewans}
                    anggotaDewans={anggotaDewans}
                    mitraEksternals={mitraEksternals}
                    notulis={notulis}
                />
            )}
        </DashboardLayout>
    );
}
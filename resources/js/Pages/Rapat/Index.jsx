// resources/js/Pages/Rapat/Index.jsx
import React, { useRef, useState, useCallback } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';

import CalendarToolbar from './Partials/CalendarToolbar';
import CalendarShell from './Partials/CalendarShell';
import EmptyHint from './Partials/EmptyHint';
import { useNormalizedEvents } from './Partials/Utils/Utils';
import ModalTambahRapat from './Partials/Components/ModalTambahRapat'; // Nama diperbarui
import CalendarLegend from './Partials/CalendarLegend';
import Reveal from '@/Components/Reveal';
import { motion, AnimatePresence } from 'framer-motion';

export default function RapatIndex({
    auth,
    meetings = [],
    canEditEvents = false,
    timeZone = 'Asia/Makassar',
    alatKelengkapanDewans = [],
    anggotaDewans = [],
    mitraEksternals = [],
    notulis = [],
    jenisRapatList = []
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

    const breadcrumbs = [
        { label: 'Kelola Jadwal Rapat', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Jadwal Rapat</h2>}
        >
            <Head title="Jadwal Rapat" />

            <div className="py-6">
                <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
                    <Reveal mode="fade-down" duration={600}>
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
                    </Reveal>

                    <Reveal mode="fade-right" delay={200} duration={500}>
                        <CalendarLegend />
                    </Reveal>
                    <Reveal mode="fade-up" delay={400} duration={800} className="relative z-0">
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
                            <CalendarShell
                                calendarRef={calendarRef}
                                timeZone={timeZone}
                                events={events}
                                onTitleChange={onTitleChange}
                                auth={auth}
                                notulis={notulis}
                                alatKelengkapanDewans={alatKelengkapanDewans}
                                anggotaDewans={anggotaDewans}
                                mitraEksternals={mitraEksternals}
                                jenisRapatList={jenisRapatList}
                                canEditEvents={canEditEvents}
                            />
                        </div>
                    </Reveal>

                    <AnimatePresence>
                        {!events.length && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <EmptyHint show={true} />
                            </motion.div>
                        )}
                    </AnimatePresence>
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
                    jenisRapatList={jenisRapatList}
                />
            )}
        </DashboardLayout>
    );
}
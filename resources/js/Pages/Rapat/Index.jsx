import React, { useRef, useState, useCallback } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';

import CalendarToolbar from './Partials/CalendarToolbar';
import CalendarShell from './Partials/CalendarShell';
import EmptyHint from './Partials/EmptyHint';
import { useNormalizedEvents } from './Partials/utils';

export default function RapatIndex({
    auth,
    meetings = [],           // dari controller
    canEditEvents = false,   // policy/role
    timeZone = 'Asia/Makassar', // dikirim dari config('app.timezone')
}) {
    const calendarRef = useRef(null);
    const [title, setTitle] = useState('Kalender Rapat');
    const [viewName, setViewName] = useState('timeGridWeek');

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

    const onEventDrop = useCallback((info) => {
        if (!canEditEvents) return info.revert?.();
        router.patch(route('rapat.reschedule', info.event.id), {
            start: info.event.startStr,
            end: info.event.endStr,
        }, { onError: () => info.revert?.() });
    }, [canEditEvents]);

    const onEventClick = useCallback((info) => {
        const ev = info.event;
        // TODO: buka ModalEditRapat
        // console.log(ev.id, ev.title, ev.startStr, ev.endStr, ev.extendedProps);
    }, []);

    return (
        <DashboardLayout user={auth.user}
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Jadwal Rapat</h2>}
        >
            <Head title="Jadwal Rapat" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CalendarToolbar
                        title={title}
                        currentView={viewName}
                        onPrev={onPrev}
                        onNext={onNext}
                        onToday={onToday}
                        onChangeView={onChangeView}
                        onAddClick={() => {
                            // TODO: buka ModalTambahRapat
                        }}
                    />

                    <CalendarShell
                        calendarRef={calendarRef}
                        timeZone={timeZone}
                        events={events}
                        editable={canEditEvents}
                        onTitleChange={onTitleChange}
                        onEventDrop={onEventDrop}
                        onEventClick={onEventClick}
                    />

                    <EmptyHint show={!events.length} />
                </div>
            </div>
        </DashboardLayout>
    );
}

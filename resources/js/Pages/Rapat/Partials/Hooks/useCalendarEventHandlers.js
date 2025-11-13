// resources/js/Pages/Rapat/Partials/Hooks/useCalendarEventHandlers.js
import { useCallback } from 'react';
import { router } from '@inertiajs/react';
import { isDateSelectable, normalizeDate } from '../Utils/calendarUtils';

export function useCalendarEventHandlers({
    canEditEvents = false,
    currentView,
    onEventDrop,
    onEventClick,
    onDateClick,
    auth, 
    canEditEvent
}) {
    // Pastikan today dihitung dengan normalizeDate
    const today = normalizeDate(new Date());

    const handleEventUpdate = useCallback((updateInfo) => {
        if (!canEditEvents) {
            updateInfo.revert();
            return false;
        }

        const { event, oldEvent } = updateInfo;

        const eventStatus = event.extendedProps?.status || event.status;
        if (!['draft', 'terjadwal'].includes(eventStatus)) {
            updateInfo.revert();
            console.log(`Event dengan status '${eventStatus}' tidak dapat dipindah`);
            return false;
        }

        let newStart = event.start;
        let newEnd = event.end;

        // Untuk semua view: hanya ubah tanggal, pertahankan waktu asli
        if (updateInfo.type === 'drop' && oldEvent && oldEvent.start) {
            const originalStart = oldEvent.start;
            newStart = new Date(newStart);
            newStart.setHours(
                originalStart.getHours(),
                originalStart.getMinutes(),
                originalStart.getSeconds(),
                originalStart.getMilliseconds()
            );

            // Jika ada end time, pertahankan juga
            if (newEnd && oldEvent.end) {
                const originalEnd = oldEvent.end;
                newEnd = new Date(newEnd);
                newEnd.setHours(
                    originalEnd.getHours(),
                    originalEnd.getMinutes(),
                    originalEnd.getSeconds(),
                    originalEnd.getMilliseconds()
                );
            }
        }

        // Validasi setelah adjustment
        if (!isDateSelectable(newStart, today)) {
            updateInfo.revert();
            return false;
        }

        if (newEnd && newEnd < newStart) {
            updateInfo.revert();
            return false;
        }

        const updateData = {
            start: newStart.toISOString(),
            end: newEnd ? newEnd.toISOString() : null
        };


        router.patch(route('rapat.reschedule', event.id), updateData, {
            preserveScroll: true,
        });

        return true;
    }, [canEditEvents, today, currentView]);

    // Handler untuk event resize (mengubah durasi)
    const handleEventResize = useCallback((resizeInfo) => {
        handleEventUpdate({ ...resizeInfo, type: 'resize' });
    }, [handleEventUpdate]);

    const handleDateClick = useCallback((info) => {
        if (!isDateSelectable(info.date, today)) return;
        onDateClick?.(info);
    }, [onDateClick, today]);


    // MODIFIKASI eventAllow untuk hanya mengizinkan perubahan tanggal, bukan waktu:
    const eventAllow = useCallback((dropInfo) => {
        const targetDate = dropInfo.start;

        if (!canEditEvent) {
            return canEditEvent(event);
        }

        const isAdmin = auth?.user?.role === 'admin';
        const isNotulis = auth?.user?.id === event.extendedProps?.notulis_id;
        const allowedStatus = ['draft', 'terjadwal'].includes(event.extendedProps?.status || event.status);

        // Validasi tanggal target (bukan waktu) 
        if (!isDateSelectable(targetDate, today)) {
            return false;
        }

        // Untuk week/day view, pastikan hanya tanggal yang berubah, waktu tetap
        // if (['timeGridWeek', 'timeGridDay'].includes(currentView)) {
        //     const originalEvent = eventsRef.current.find(ev => ev.id === dropInfo.event.id);
        //     if (originalEvent) {
        //         const originalStart = new Date(originalEvent.start);
        //         const targetStart = new Date(targetDate);

        //         // Set waktu target sama dengan waktu asli
        //         targetStart.setHours(
        //             originalStart.getHours(),
        //             originalStart.getMinutes(),
        //             originalStart.getSeconds()
        //         );

        //         // Update dropInfo dengan waktu yang dikoreksi
        //         dropInfo.start = targetStart;

        //         // Jika ada end time, pertahankan durasi yang sama
        //         if (dropInfo.end && originalEvent.end) {
        //             const originalEnd = new Date(originalEvent.end);
        //             const duration = originalEnd.getTime() - originalStart.getTime();
        //             const targetEnd = new Date(targetStart.getTime() + duration);
        //             dropInfo.end = targetEnd;
        //         }
        //     }
        // }

        return (isAdmin || !isNotulis) && allowedStatus && isDateSelectable(dropInfo.start, today);
    }, [canEditEvent, auth, today]);

    const selectAllow = useCallback((selectInfo) =>
        isDateSelectable(selectInfo.start, today), [today]);

    // Day cell mount handler
    const dayCellDidMount = useCallback((arg) => {
        const { date, el } = arg;
        const normalized = normalizeDate(date);
        const dayOfWeek = normalized.getDay();
        const isPast = normalized < today;
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const disabled = isWeekend || isPast;

        el.classList.remove('fc-day-disabled', 'fc-day-weekend', 'fc-day-past');
        el.style.removeProperty('background');
        el.style.removeProperty('background-color');
        el.style.removeProperty('opacity');
        el.style.removeProperty('pointer-events');
        el.style.removeProperty('cursor');

        if (disabled) {
            el.classList.add('fc-day-disabled');
            if (isWeekend) el.classList.add('fc-day-weekend');
            if (isPast) el.classList.add('fc-day-past');

            el.style.setProperty('pointer-events', 'none', 'important');
            el.style.setProperty('cursor', 'not-allowed', 'important');

            if (dayOfWeek === 0 || dayOfWeek === 6) {
                el.title = 'Weekend - Tidak dapat membuat jadwal';
            } else if (isPast) {
                el.title = 'Tanggal lampau - Tidak dapat membuat jadwal';
            }
        } else {
            el.style.setProperty('pointer-events', 'auto', 'important');
            el.style.setProperty('cursor', 'pointer', 'important');
            el.title = 'Klik untuk membuat jadwal';
        }
    }, [today]);

    // Day header mount handler
    const dayHeaderDidMount = useCallback((arg) => {
        const { el, date } = arg;
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            el.classList.add('fc-weekend-header');
        }
    }, []);

    // Event mount handler
    const eventDidMount = useCallback((info) => {
        const { event, el } = info;
        const status = event.extendedProps?.status || event.status || 'draft';

        const canEdit = canEditEvent ? canEditEvent(event) : ['draft', 'terjadwal'].includes(status);

        if (['draft', 'terjadwal'].includes(status)) {
            el.classList.add('fc-event-draggable');
        } else {
            el.classList.add('fc-event-non-draggable');
            el.style.pointerEvents = 'none';
            el.title = `Rapat ${status} - Tidak dapat dipindah`;
        }
    }, []);

    return {
        handleDateClick,
        handleEventResize,
        // handleEventClick,
        eventAllow,
        selectAllow,
        dayCellDidMount,
        dayHeaderDidMount,
        eventDidMount
    };
}
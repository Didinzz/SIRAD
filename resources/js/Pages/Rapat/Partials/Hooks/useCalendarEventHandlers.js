import { useCallback } from 'react';
import { isDateSelectable, normalizeDate } from '../Utils/calendarUtils';

export function useCalendarEventHandlers({
    canEditEvents = false, // (Diabaikan, logika ada di CalendarShell)
    currentView,
    onEventDrop,
    onEventClick,
    onDateClick,
    auth,
    isAdmin, // Terima prop ini dari CalendarShell
    eventsRef
}) {
    const today = normalizeDate(new Date());

    const handleEventResize = useCallback((resizeInfo) => {
        if (!isAdmin) {
            resizeInfo.revert();
            return;
        }
    }, [isAdmin]);

    const handleDateClick = useCallback((info) => {
        if (!isAdmin) return; // Hanya admin bisa klik tanggal kosong
        if (!isDateSelectable(info.date, today)) return;
        onDateClick?.(info);
    }, [onDateClick, today, isAdmin]);

    const eventAllow = useCallback((dropInfo, draggedEvent) => {
        if (!draggedEvent) return true;

        if (!isAdmin) return false;

        if (!isDateSelectable(dropInfo.start, today)) return false;

        const status = draggedEvent.extendedProps?.status || draggedEvent.status || 'draft';
        if (!['draft', 'terjadwal'].includes(status)) return false;

        return true;
    }, [today, isAdmin]);

    const selectAllow = useCallback((selectInfo) =>
        isDateSelectable(selectInfo.start, today), [today]);

    const dayCellDidMount = useCallback((arg) => {
        const { date, el } = arg;
        const normalized = normalizeDate(date);
        const disabled = !isDateSelectable(date, today);

        el.classList.remove('fc-day-disabled', 'fc-day-weekend', 'fc-day-past');

        if (disabled) {
            el.classList.add('fc-day-disabled');
            if (date.getDay() === 0 || date.getDay() === 6) el.classList.add('fc-day-weekend');
            if (normalized < today) el.classList.add('fc-day-past');

            el.style.pointerEvents = 'none';
            el.style.cursor = 'not-allowed';
        } else {
            el.style.pointerEvents = 'auto';
            el.style.cursor = 'pointer';
        }
    }, [today]);

    const dayHeaderDidMount = useCallback((arg) => {
        if (arg.date.getDay() === 0 || arg.date.getDay() === 6) {
            arg.el.classList.add('fc-weekend-header');
        }
    }, []);

    const eventDidMount = useCallback((info) => {
        const { event, el } = info;
        const status = event.extendedProps?.status || event.status || 'draft';

        el.classList.remove('fc-event-draggable', 'fc-event-non-draggable');
        el.style.pointerEvents = '';
        el.style.cursor = '';

        const isDraggable = isAdmin && ['draft', 'terjadwal'].includes(status);

        if (isDraggable) {
            el.classList.add('fc-event-draggable');
            el.style.cursor = 'move';
            el.style.pointerEvents = 'auto';
        } else {
            el.classList.add('fc-event-non-draggable');
            el.style.cursor = 'pointer'; // Tetap pointer agar bisa diklik detail
        }
    }, [isAdmin]);

    return {
        handleDateClick,
        handleEventResize,
        eventAllow,
        selectAllow,
        dayCellDidMount,
        dayHeaderDidMount,
        eventDidMount
    };
}
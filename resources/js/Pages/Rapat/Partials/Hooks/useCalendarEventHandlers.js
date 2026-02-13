import { useCallback } from 'react';
import { isDateSelectable, normalizeDate } from '../Utils/calendarUtils';
import toast from 'react-hot-toast';

export function useCalendarEventHandlers({
    canEditEvents, // isAdmin
    currentView,
    onEventDrop,
    onEventClick,
    onDateClick,
    auth,
    eventsRef
}) {
    const today = normalizeDate(new Date());

    const handleEventResize = useCallback((resizeInfo) => {
        if (!canEditEvents) {
            resizeInfo.revert();
        }
    }, [canEditEvents]);

    const handleDateClick = useCallback((info) => {
        if (!canEditEvents) return;
        if (!isDateSelectable(info.date, today)) return;
        onDateClick?.(info);
    }, [onDateClick, today, canEditEvents]);

    const eventAllow = useCallback((dropInfo, draggedEvent) => {
        const targetDate = new Date(dropInfo.start);
        const now = new Date();

        now.setHours(0, 0, 0, 0);

        return targetDate >= now;
    }, []);

    const selectAllow = useCallback((selectInfo) =>
        isDateSelectable(selectInfo.start, today), [today]);

    // --- STYLE HANDLERS ---
    const dayCellDidMount = useCallback((arg) => {
        const { date, el } = arg;
        const normalized = normalizeDate(date);
        const disabled = !isDateSelectable(date, today);

        el.classList.remove('fc-day-disabled', 'fc-day-weekend', 'fc-day-past');

        if (disabled) {
            el.classList.add('fc-day-disabled');
            if (date.getDay() === 0 || date.getDay() === 6) el.classList.add('fc-day-weekend');
            if (normalized < today) el.classList.add('fc-day-past');

            // Visual saja
            el.style.backgroundColor = '#f9fafb';
        }
    }, [today]);

    const dayHeaderDidMount = useCallback((arg) => {
        if (arg.date.getDay() === 0 || arg.date.getDay() === 6) {
            arg.el.classList.add('fc-weekend-header');
        }
    }, []);

    const eventDidMount = useCallback((info) => {
        const { event, el } = info;

        // Hanya tambahkan class untuk styling visual (cursor), jangan ubah logic interaksi
        const status = event.extendedProps?.status || 'draft';
        const isPast = event.end ? new Date(event.end) < new Date() : new Date(event.start) < new Date();

        // Logika sederhana untuk visual cursor
        // (Logika "Bisa Drag" sesungguhnya ada di CalendarShell -> eventStartEditable)
        const isDraggable = canEditEvents && !isPast && ['draft', 'terjadwal'].includes(status);

        if (isDraggable) {
            el.style.cursor = 'move';
        } else {
            el.style.cursor = 'pointer'; // Tetap pointer agar bisa diklik untuk detail
        }
    }, [canEditEvents]);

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
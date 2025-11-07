import React, { useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

export default function CalendarShell({
    calendarRef,
    timeZone = 'Asia/Makassar',
    events = [],
    editable = false,
    onTitleChange,
    onEventDrop,
    onEventClick,
    onDateClick,
}) {
    // Helper: Normalize date
    const normalizeDate = (date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
    };

    const today = normalizeDate(new Date());

    // Check if date is disabled
    const isDisabledDate = (date) => {
        const normalized = normalizeDate(date);
        const dayOfWeek = normalized.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const isPast = normalized < today;
        return isWeekend || isPast;
    };

    // Force apply styles after calendar changes
    const forceApplyDisabledStyles = () => {
        requestAnimationFrame(() => {
            const disabledCells = document.querySelectorAll('.fc-day-disabled');
            disabledCells.forEach((cell) => {
                cell.style.setProperty('pointer-events', 'none', 'important');
                cell.style.setProperty('cursor', 'not-allowed', 'important');
                if (cell.classList.contains('fc-day-weekend')) {
                    const gradient =
                        'repeating-linear-gradient(45deg, #f9fafb, #f9fafb 10px, #f3f4f6 10px, #f3f4f6 20px)';
                    cell.style.setProperty('background', gradient, 'important');
                } else {
                    cell.style.setProperty('background-color', '#f3f4f6', 'important');
                }
                if (cell.classList.contains('fc-day-past')) {
                    cell.style.setProperty('opacity', '0.5', 'important');
                }
            });
        });
    };

    // Watch DOM changes to reapply disabled styles
    useEffect(() => {
        const calendarElement = calendarRef.current?.getApi()?.el;
        if (!calendarElement) return;

        const observer = new MutationObserver((mutations) => {
            let needsReapply = false;
            mutations.forEach((mutation) => {
                if (
                    mutation.target.classList?.contains('fc-daygrid-body') ||
                    mutation.target.classList?.contains('fc-scrollgrid-sync-table')
                ) {
                    needsReapply = true;
                }
            });
            if (needsReapply) forceApplyDisabledStyles();
        });

        observer.observe(calendarElement, {
            childList: true,
            subtree: true,
        });

        forceApplyDisabledStyles();
        return () => observer.disconnect();
    }, [calendarRef]);

    // Handle date click
    const handleDateClick = (info) => {
        if (isDisabledDate(info.date)) return;
        onDateClick?.(info);
    };

    // Handle event drop
    const handleEventDrop = (dropInfo) => {
        if (isDisabledDate(dropInfo.event.start)) {
            dropInfo.revert();
            alert('Tidak dapat memindahkan event ke tanggal yang disabled');
            return;
        }
        onEventDrop?.(dropInfo);
    };

    return (
        <div className="rounded-xl border bg-white p-3 shadow-sm">
            <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                initialDate={new Date()}
                timeZone={timeZone}
                locale="id"
                height={750}
                aspectRatio={1.45}
                headerToolbar={false}
                // weekends={false}
                buttonText={{
                    today: 'Hari ini',
                    month: 'Bulan',
                    week: 'Minggu',
                    day: 'Hari',
                }}
                firstDay={1}
                slotMinTime="07:00:00"
                slotMaxTime="19:00:00"
                nowIndicator={true}
                dayMaxEvents={true}
                stickyHeaderDates={true}
                events={events}
                editable={editable}
                selectable={false}
                eventClick={onEventClick}
                eventDrop={handleEventDrop}
                dateClick={handleDateClick}
                eventAllow={(dropInfo) => !isDisabledDate(dropInfo.start)}
                selectAllow={(selectInfo) => !isDisabledDate(selectInfo.start)}
                datesSet={(arg) => {
                    onTitleChange?.(arg.view.title, arg.view.type);
                    setTimeout(forceApplyDisabledStyles, 100);
                }}
                dayCellDidMount={(arg) => {
                    const { el, date } = arg;
                    el.classList.remove('fc-day-disabled', 'fc-day-weekend', 'fc-day-past');
                    el.style.removeProperty('background');
                    el.style.removeProperty('background-color');
                    el.style.removeProperty('opacity');
                    el.style.removeProperty('pointer-events');
                    el.style.removeProperty('cursor');

                    if (isDisabledDate(date)) {
                        el.classList.add('fc-day-disabled');
                        const normalized = normalizeDate(date);
                        const dayOfWeek = normalized.getDay();
                        const isPast = normalized < today;

                        if (dayOfWeek === 0 || dayOfWeek === 6) el.classList.add('fc-day-weekend');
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

                    el.offsetHeight; // reflow trigger
                }}
                dayHeaderDidMount={(arg) => {
                    const { el, date } = arg;
                    const dayOfWeek = date.getDay();
                    if (dayOfWeek === 0 || dayOfWeek === 6) el.classList.add('fc-weekend-header');
                }}
                viewDidMount={() => forceApplyDisabledStyles()}
            />
        </div>
    );
}

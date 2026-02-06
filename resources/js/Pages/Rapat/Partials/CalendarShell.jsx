import React, { useState, useRef, useEffect, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction'; // Wajib untuk drag & drop
import { useCalendarStyles, useForceApplyDisabledStyles } from './Hooks/useCalendarStyles';
import { useCalendarEventHandlers } from './Hooks/useCalendarEventHandlers';
import { getEventStyle } from './eventStyles';
import { calendarConfig, commonCalendarProps } from './Config/calendarConfig';
import { FaLocationDot } from 'react-icons/fa6';
import { IoIosTime } from "react-icons/io";
import ConfirmationModal from './Components/ConfrimationModal';
import toast from 'react-hot-toast';
import { router } from '@inertiajs/react';
import ModalEditRapat from './Components/ModalEditRapat';
import ModalDetailRapat from './Components/ModalDetailRapat';

export default function CalendarShell({
    calendarRef,
    timeZone = 'Asia/Makassar',
    events = [],
    editable = false,
    onTitleChange,
    onEventDrop,
    onDateClick,
    alatKelengkapanDewans = [],
    anggotaDewans = [],
    mitraEksternals = [],
    notulis = [],
    auth,
}) {
    const [currentView, setCurrentView] = useState('dayGridMonth');
    const [confirmationModal, setConfirmationModal] = useState({
        show: false,
        eventData: null,
        dropInfo: null,
    });
    const [isLoading, setIsLoading] = useState(false);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const eventsRef = useRef(events);

    useEffect(() => {
        eventsRef.current = events;
    }, [events]);

    // --- 1. LOGIKA PERMISSION ---
    const isAdmin = auth?.user?.role === 'admin';

    // Fungsi ini hanya untuk cek visual (apakah boleh edit detail)
    const canEditDetail = useCallback((event) => {
        const isNotulis = auth?.user?.id === event.extendedProps?.notulis_id;
        // Admin bisa semua, Notulis bisa miliknya sendiri
        return isAdmin || isNotulis;
    }, [auth, isAdmin]);

    // --- 2. HOOKS ---
    useCalendarStyles();
    const { forceApplyDisabledStyles } = useForceApplyDisabledStyles(calendarRef, events);

    const {
        handleDateClick,
        handleEventResize,
        eventAllow,
        selectAllow,
        dayCellDidMount,
        dayHeaderDidMount,
        eventDidMount
    } = useCalendarEventHandlers({
        canEditEvents: editable,
        currentView,
        onEventDrop,
        onDateClick,
        auth,
        // Kirim isAdmin ke hook agar hook tahu aturan mainnya
        isAdmin: isAdmin,
        eventsRef
    });

    // Helper Format
    const formatTime = (date) => {
        if (!date) return '';
        return date.toLocaleTimeString('id-ID', {
            hour: '2-digit', minute: '2-digit', hour12: false
        });
    };

    const formatDateForModal = (date) => {
        if (!date) return '';
        return date.toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        });
    };

    // --- 3. HANDLER DRAG & DROP (INTI PERBAIKAN) ---
    const handleEventDrop = (dropInfo) => {
        // 🛑 CEK 1: Jika BUKAN ADMIN, langsung tolak.
        if (!isAdmin) {
            toast.error('Akses Ditolak: Hanya Admin yang dapat memindahkan jadwal.');
            dropInfo.revert(); // Kembalikan ke posisi semula
            return; // BERHENTI DI SINI (Modal tidak akan terbuka)
        }

        const { event, oldEvent } = dropInfo;

        // 🛑 CEK 2: Cek Status Rapat
        const status = event.extendedProps?.status || event.status;
        if (!['draft', 'terjadwal'].includes(status)) {
            toast.error(`Rapat ${status} tidak dapat dipindah.`);
            dropInfo.revert();
            return;
        }

        // --- JIKA LOLOS, BARU BUKA MODAL ---

        // Logika Time Preservation
        const originalStartTime = oldEvent ? {
            hours: oldEvent.start.getHours(),
            minutes: oldEvent.start.getMinutes(),
            seconds: oldEvent.start.getSeconds()
        } : null;

        const originalEndTime = oldEvent && oldEvent.end ? {
            hours: oldEvent.end.getHours(),
            minutes: oldEvent.end.getMinutes(),
            seconds: oldEvent.end.getSeconds()
        } : null;

        if (originalStartTime) {
            const newStart = new Date(event.start);
            newStart.setHours(originalStartTime.hours, originalStartTime.minutes, originalStartTime.seconds);
            event.setStart(newStart);
        }

        if (originalEndTime && event.end) {
            const newEnd = new Date(event.end);
            newEnd.setHours(originalEndTime.hours, originalEndTime.minutes, originalEndTime.seconds);
            event.setEnd(newEnd);
        }

        const correctedDropInfo = { ...dropInfo, event: event };

        const eventData = {
            title: event.title,
            oldTime: `${formatTime(oldEvent.start)}${oldEvent.end ? ` - ${formatTime(oldEvent.end)}` : ''}`,
            newTime: `${formatTime(event.start)}${event.end ? ` - ${formatTime(event.end)}` : ''}`,
            oldDate: formatDateForModal(oldEvent.start),
            newDate: formatDateForModal(event.start),
        };

        // Buka Modal Konfirmasi (Hanya untuk Admin yang lolos cek di atas)
        setConfirmationModal({
            show: true,
            eventData,
            dropInfo: correctedDropInfo
        });
    };

    // --- Handler Update ke Server ---
    const handleEventUpdate = async (dropInfo) => {
        const { event } = dropInfo;
        // Double check di sisi logic update
        if (!isAdmin) return false;

        try {
            const updateData = {
                start_at: event.start.toISOString(), // Sesuaikan dengan controller (start_at)
                end_at: event.end ? event.end.toISOString() : null // Sesuaikan dengan controller (end_at)
            };

            await router.patch(route('rapat.reschedule', event.id), updateData, {
                preserveScroll: true,
            });
            return true;
        } catch (error) {
            return false;
        }
    };

    // --- Handler Konfirmasi Modal ---
    const handleConfirmChange = async () => {
        if (!confirmationModal.dropInfo) return;
        setIsLoading(true);
        try {
            const success = await handleEventUpdate(confirmationModal.dropInfo);
            if (success) {
                setConfirmationModal({ show: false, eventData: null, dropInfo: null });
            } else {
                confirmationModal.dropInfo.revert();
                toast.error('Gagal mengubah jadwal');
            }
        } catch (error) {
            confirmationModal.dropInfo.revert();
            toast.error('Terjadi kesalahan');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancelChange = () => {
        if (confirmationModal.dropInfo) confirmationModal.dropInfo.revert();
        setConfirmationModal({ show: false, eventData: null, dropInfo: null });
    };

    const handleEventClick = useCallback((info) => {
        const event = info.event;
        const eventData = {
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            extendedProps: event.extendedProps
        };
        setSelectedEvent(eventData);

        // Admin buka Edit, Notulis buka Detail
        if (isAdmin) {
            setShowEditModal(true);
        } else {
            setShowDetailModal(true);
        }
    }, [isAdmin]);

    const handleDatesSet = (arg) => {
        setCurrentView(arg.view.type);
        onTitleChange?.(arg.view.title, arg.view.type);
        setTimeout(forceApplyDisabledStyles, 100);
    };

    // --- Render Content ---
    const renderEventContent = (info) => {
        const { event } = info;
        const title = event.title || 'No Title';
        const status = event.extendedProps?.status || event.status || 'draft';
        const location = event.extendedProps?.location || event.location || '';

        const startTime = formatTime(event.start);
        const endTime = formatTime(event.end);

        const isMonthView = currentView === 'dayGridMonth';
        const style = getEventStyle(status, isMonthView ? 'month' : 'week');

        // Visual Cue: Apakah bisa di-drag? (Hanya admin)
        const canDrag = isAdmin && ['draft', 'terjadwal'].includes(status);
        const cursorStyle = canDrag ? 'move' : 'pointer';

        if (isMonthView) {
            return (
                <div style={{ ...style, cursor: cursorStyle }} className="fc-event-content w-full h-full flex items-center relative group" title={title}>
                    {title}
                </div>
            );
        }

        return (
            <div style={{ ...style, cursor: cursorStyle }} className="fc-event-content p-1 w-full h-full">
                <div className="font-semibold text-sm leading-tight">{title}</div>
                <div className="text-xs font-medium text-gray-700 mt-1 flex items-center gap-1">
                    <IoIosTime /> {startTime} - {endTime}
                </div>
                {location && (
                    <div className="text-xs opacity-80 mt-1 flex items-center gap-1">
                        <FaLocationDot /> {location}
                    </div>
                )}
                {!canDrag && isAdmin && (
                    <div className="text-[9px] text-red-700 font-bold mt-1">🔒 Terkunci</div>
                )}
            </div>
        );
    };

    const customCalendarProps = {
        ...commonCalendarProps,
        height: 800,
        contentHeight: "auto",
    };

    return (
        <>
            <div className="rounded-xl border bg-white p-3 shadow-sm w-full">
                <FullCalendar
                    {...calendarConfig}
                    {...customCalendarProps}
                    ref={calendarRef}
                    timeZone="local"
                    events={events}
                    eventDisplay="block"
                    weekends={false}
                    eventContent={renderEventContent}

                    // --- PROPERTI KUNCI UNTUK BLOKIR DRAG ---
                    // Kita aktifkan 'editable' agar Admin bisa drag.
                    // Namun untuk Notulis, meskipun 'editable=true' (misal default),
                    // handleEventDrop kita di atas akan langsung memblokirnya.
                    // Lebih aman lagi jika kita set 'editable' berdasarkan isAdmin.
                    editable={isAdmin}
                    droppable={isAdmin}
                    eventStartEditable={isAdmin}
                    eventDurationEditable={isAdmin}
                    // ----------------------------------------

                    eventClick={handleEventClick}
                    eventDrop={handleEventDrop} // Handler custom kita
                    eventResize={handleEventResize} // (Dari hook)
                    dateClick={handleDateClick}
                    datesSet={handleDatesSet}

                    eventAllow={eventAllow}
                    selectAllow={selectAllow}

                    dayCellDidMount={dayCellDidMount}
                    dayHeaderDidMount={dayHeaderDidMount}
                    eventDidMount={eventDidMount}
                    viewDidMount={forceApplyDisabledStyles}

                    allDayMaintainDuration={true}
                />
            </div>

            <ConfirmationModal
                show={confirmationModal.show}
                onClose={handleCancelChange}
                onConfirm={handleConfirmChange}
                eventData={confirmationModal.eventData}
                isLoading={isLoading}
            />

            <ModalEditRapat
                show={showEditModal}
                onClose={() => setShowEditModal(false)}
                event={selectedEvent}
                alatKelengkapanDewans={alatKelengkapanDewans}
                anggotaDewans={anggotaDewans}
                mitraEksternals={mitraEksternals}
                notulis={notulis}
                auth={auth}
            />

            <ModalDetailRapat
                show={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                event={selectedEvent}
            />
        </>
    );
}
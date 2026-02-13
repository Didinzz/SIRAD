import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useCalendarStyles } from './Hooks/useCalendarStyles';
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
    onTitleChange,
    onEventDrop,
    onDateClick,
    alatKelengkapanDewans = [],
    anggotaDewans = [],
    mitraEksternals = [],
    notulis = [],
    jenisRapatList = [],
    auth,
    canEditEvents
}) {
    const [currentView, setCurrentView] = useState('dayGridMonth');
    const [confirmationModal, setConfirmationModal] = useState({ show: false, eventData: null, dropInfo: null });
    const [isLoading, setIsLoading] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const eventsRef = useRef(events);
    useEffect(() => { eventsRef.current = events; }, [events]);

    const isAdmin = auth?.user?.role === 'admin';

    // --- 1. PROSES DATA (KUNCI AGAR DRAG NYALA/MATI SESUAI LOGIKA) ---
    const processedEvents = useMemo(() => {
        return events.map((evt) => {
            const start = new Date(evt.start);
            const end = evt.end ? new Date(evt.end) : start;
            const now = new Date();

            const isPast = end < now;
            const status = evt.extendedProps?.status || 'draft';

            // Logic: Event hanya bisa di-drag jika Admin, Belum Lewat, dan Status Valid
            const canEdit = isAdmin && !isPast && ['draft', 'terjadwal'].includes(status);

            return {
                ...evt,
                // Setting ini dibaca FullCalendar untuk mengaktifkan/mematikan drag handle
                editable: canEdit,
                startEditable: canEdit,
                durationEditable: canEdit,

                // Props custom untuk styling di renderEventContent
                extendedProps: {
                    ...evt.extendedProps,
                    isEditableCustom: canEdit,
                    isPastCustom: isPast
                }
            };
        });
    }, [events, isAdmin]);

    // --- 2. CLASS NAME TANGGAL (PENGGANTI HOOK LAMA) ---
    // Ini memberi warna tanpa merusak fungsi Drag & Drop
    const getDayCellClassNames = (arg) => {
        const date = arg.date;
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        const classes = [];
        if (date < now) classes.push('fc-day-past-custom'); // Class untuk CSS arsiran
        if (date.getDay() === 0 || date.getDay() === 6) classes.push('fc-day-weekend-custom');
        return classes;
    };

    // Helper
    const isEventPast = useCallback((event) => {
        if (!event) return false;
        const now = new Date();
        const eventEnd = event.end ? new Date(event.end) : new Date(event.start);
        return eventEnd < now;
    }, []);

    useCalendarStyles(); // Inject CSS dari eventStyles.js

    const {
        handleDateClick,
        eventAllow, // Logic validasi drop (cegah drop ke masa lalu)
        selectAllow,
        dayHeaderDidMount,
        eventDidMount
    } = useCalendarEventHandlers({
        canEditEvents: isAdmin,
        currentView,
        onEventDrop,
        onDateClick,
        auth,
        eventsRef
    });

    const formatTime = (date) => date?.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }) || '';
    const formatDateForModal = (date) => date?.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) || '';

    // --- 3. HANDLER DROP ---
    const handleEventDrop = (dropInfo) => {
        if (!isAdmin) { dropInfo.revert(); return; }

        const { event, oldEvent } = dropInfo;

        setConfirmationModal({
            show: true,
            eventData: {
                title: event.title,
                oldTime: formatTime(oldEvent.start),
                newTime: formatTime(event.start),
                oldDate: formatDateForModal(oldEvent.start),
                newDate: formatDateForModal(event.start),
            },
            dropInfo: dropInfo
        });
    };

    // --- 4. RENDER CONTENT ---
    const renderEventContent = (info) => {
        const { event } = info;
        const title = event.title;
        const status = event.extendedProps?.status || 'draft';
        const location = event.extendedProps?.location || '';

        const isEditable = event.extendedProps?.isEditableCustom;
        const isPast = event.extendedProps?.isPastCustom;

        const style = getEventStyle(status, currentView === 'dayGridMonth' ? 'month' : 'week');

        let lockIcon = null;
        if (isAdmin && !isEditable) {
            lockIcon = isPast ? '🔒' : '🔒';
        }

        // --- STYLE RENDER ---
        // Kita tidak perlu pointerEvents: auto disini lagi, 
        // karena kita sudah fix di CSS Global (.fc-event { pointer-events: auto })

        // Cukup tambahkan cursor visual
        const cursorStyle = isEditable ? 'move' : 'pointer';

        if (currentView === 'dayGridMonth') {
            return (
                <div style={{ ...style, cursor: cursorStyle }} className="fc-event-content w-full h-full flex items-center px-1 overflow-hidden">
                    <span className="truncate w-full">{title}</span>
                    {lockIcon && <span className="ml-1 text-[10px]">{lockIcon}</span>}
                </div>
            );
        }

        return (
            <div style={{ ...style, cursor: cursorStyle }} className="fc-event-content p-1 w-full h-full flex flex-col">
                <div className="font-semibold text-xs flex justify-between items-start">
                    <span className="line-clamp-2">{title}</span>
                    {lockIcon && <span className="text-[10px] opacity-75 ml-1">{lockIcon}</span>}
                </div>
                <div className="text-[10px] font-medium mt-1 flex items-center gap-1 opacity-90">
                    <IoIosTime /> {formatTime(event.start)}
                </div>
                {location && (
                    <div className="text-[10px] opacity-80 mt-auto flex items-center gap-1 truncate">
                        <FaLocationDot /> {location}
                    </div>
                )}
            </div>
        );
    };

    // --- HANDLER LAINNYA ---
    const handleConfirmChange = async () => {
        if (!confirmationModal.dropInfo) return;
        setIsLoading(true);
        try {
            const { event } = confirmationModal.dropInfo;
            await router.patch(route('rapat.reschedule', event.id), {
                start_at: event.start.toISOString(),
                end_at: event.end ? event.end.toISOString() : null
            }, { preserveScroll: true });

            setConfirmationModal({ show: false, eventData: null, dropInfo: null });
        } catch (e) {
            confirmationModal.dropInfo.revert();
            toast.error('Gagal');
        }
        setIsLoading(false);
    };

    const handleCancelChange = () => {
        confirmationModal.dropInfo?.revert();
        setConfirmationModal({ show: false, eventData: null, dropInfo: null });
    };

    const handleEventClick = useCallback((info) => {
        const event = info.event;
        const isPast = event.extendedProps?.isPastCustom;
        const status = event.extendedProps?.status;

        // Kirim full extendedProps agar modal dapat data lengkap
        setSelectedEvent({
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            ...event.extendedProps, // Spread extendedProps
            extendedProps: event.extendedProps // Simpan juga sebagai nested obj jika perlu
        });

        if (status === 'selesai' || status === 'dibatalkan' || isPast) {
            setShowDetailModal(true);
        }else{
            if(canEditEvents){
                setShowEditModal(true);
            }else{
                setShowDetailModal(true);
            }
        }
    }, [isAdmin]);

    return (
        <>
            <div className="rounded-xl border bg-white p-3 shadow-sm w-full">
                <FullCalendar
                    {...calendarConfig}
                    {...commonCalendarProps}
                    ref={calendarRef}
                    timeZone="local"

                    // 1. Data Event (Sudah ada flag editable)
                    events={processedEvents}

                    weekends={false}
                    eventContent={renderEventContent}

                    // 2. Config Drag & Drop
                    editable={true}
                    droppable={true}
                    eventResizableFromStart={false}

                    // 3. Logic Validasi Drop
                    eventAllow={eventAllow}
                    selectAllow={selectAllow}

                    // 4. Styling Tanggal (Pengganti Hook Lama)
                    dayCellClassNames={getDayCellClassNames}

                    eventClick={handleEventClick}
                    eventDrop={handleEventDrop}
                    eventResize={(info) => info.revert()}
                    dateClick={handleDateClick}

                    datesSet={(arg) => {
                        setCurrentView(arg.view.type);
                        onTitleChange?.(arg.view.title, arg.view.type);
                    }}

                    dayHeaderDidMount={dayHeaderDidMount}
                    eventDidMount={eventDidMount}

                    allDayMaintainDuration={true}
                    height={800}
                />
            </div>

            <ConfirmationModal
                show={confirmationModal.show}
                onClose={handleCancelChange}
                onConfirm={handleConfirmChange}
                isLoading={isLoading}
                eventData={confirmationModal.eventData}
            />

            <ModalEditRapat
                show={showEditModal}
                onClose={() => setShowEditModal(false)}
                event={selectedEvent}
                alatKelengkapanDewans={alatKelengkapanDewans}
                anggotaDewans={anggotaDewans}
                mitraEksternals={mitraEksternals}
                notulis={notulis}
                jenisRapatList={jenisRapatList}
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
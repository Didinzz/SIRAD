// resources/js/Pages/Rapat/Partials/CalendarShell.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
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

    useCalendarStyles();
    const { forceApplyDisabledStyles } = useForceApplyDisabledStyles(calendarRef, events);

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

        // Gunakan auth dari prop component
        const isAdmin = auth?.user?.role === 'admin';
        const isNotulis = auth?.user?.id === event.extendedProps.notulis_id;


        if (isAdmin) {
            setShowEditModal(true);
        } else {
            setShowDetailModal(true);
        }
    }, [auth]); // Tambahkan auth sebagai dependency


    const canEditEvent = useCallback((event) => {
        const isAdmin = auth?.user?.role === 'admin';
        const isNotulis = auth?.user?.id === event.extendedProps?.notulis_id;
        const allowedStatus = ['draft', 'terjadwal'].includes(event.extendedProps?.status || event.status);

        return (isAdmin || !isNotulis) && allowedStatus;
    }, [auth]);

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
        canEditEvent
        // Hapus onEventClick karena kita handle sendiri
    });

    // Format waktu untuk modal
    const formatTime = (date) => {
        if (!date) return '';
        return date.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    // Format tanggal untuk modal
    const formatDateForModal = (date) => {
        if (!date) return '';
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const handleEventDrop = (dropInfo) => {
        const { event, oldEvent } = dropInfo;

        if (!canEditEvent(event)) {
            toast.error('Anda tidak memiliki izin untuk memindahkan rapat ini');
            dropInfo.revert();
            return;
        }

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
            newStart.setHours(
                originalStartTime.hours,
                originalStartTime.minutes,
                originalStartTime.seconds
            );
            event.setStart(newStart);
        }

        if (originalEndTime && event.end) {
            const newEnd = new Date(event.end);
            newEnd.setHours(
                originalEndTime.hours,
                originalEndTime.minutes,
                originalEndTime.seconds
            );
            event.setEnd(newEnd);
        }

        const correctedDropInfo = {
            ...dropInfo,
            event: event
        };

        const eventData = {
            title: event.title,
            oldTime: `${formatTime(oldEvent.start)}${oldEvent.end ? ` - ${formatTime(oldEvent.end)}` : ''}`,
            newTime: `${formatTime(event.start)}${event.end ? ` - ${formatTime(event.end)}` : ''}`,
            oldDate: formatDateForModal(oldEvent.start),
            newDate: formatDateForModal(event.start),
        };

        setConfirmationModal({
            show: true,
            eventData,
            dropInfo: correctedDropInfo
        });
    };

    const handleEventUpdate = async (dropInfo) => {
        const { event, oldEvent } = dropInfo;

        if (!canEditEvent(event)) {
            toast.error('Anda tidak memiliki izin untuk mengubah rapat ini');
            return false;
        }

        const eventStatus = event.extendedProps?.status || event.status;
        if (!['draft', 'terjadwal'].includes(eventStatus)) {
            toast.error(`Event dengan status '${eventStatus}' tidak dapat dipindah`);
            return false;
        }

        try {
            const updateData = {
                start: event.start.toISOString(),
                end: event.end ? event.end.toISOString() : null
            };


            // Kirim request ke server menggunakan Inertia
            await router.patch(route('rapat.reschedule', event.id), updateData, {
                preserveScroll: true,
            });

            return true;
        } catch (error) {
            console.error('Error updating event:', error);
            return false;
        }
    };

    const handleConfirmChange = async () => {
        if (!confirmationModal.dropInfo) return;

        setIsLoading(true);

        try {
            // Panggil fungsi update event yang sebenarnya
            const success = await handleEventUpdate(confirmationModal.dropInfo);

            if (success) {
                setConfirmationModal({ show: false, eventData: null, dropInfo: null });
            } else {
                confirmationModal.dropInfo.revert();
                toast.error('Gagal mengubah jadwal rapat');
            }
        } catch (error) {
            console.error('Failed to update event:', error);
            confirmationModal.dropInfo.revert();
            toast.error('Terjadi kesalahan saat mengubah jadwal');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancelChange = () => {
        if (confirmationModal.dropInfo) {
            confirmationModal.dropInfo.revert();
        }
        setConfirmationModal({ show: false, eventData: null, dropInfo: null });
    };

    const handleDatesSet = (arg) => {
        setCurrentView(arg.view.type);
        onTitleChange?.(arg.view.title, arg.view.type);
        setTimeout(forceApplyDisabledStyles, 100);
    };

    const renderEventContent = (info) => {
        const { event } = info;
        const title = event.title || 'No Title';
        const status = event.extendedProps?.status || event.status || 'draft';
        const location = event.extendedProps?.location || event.location || '';

        const startTime = formatTime(event.start);
        const endTime = formatTime(event.end);

        const isMonthView = currentView === 'dayGridMonth';
        const style = getEventStyle(status, isMonthView ? 'month' : 'week');

        const canDrag = canEditEvent(event);

        console.log(canDrag)
        const cursorStyle = canDrag ? 'move' : 'pointer';

        if (isMonthView) {
            const tooltipText = `${title}\nWaktu: ${startTime} - ${endTime}\nLokasi: ${location}\nStatus: ${status}`;

            return (
                <div
                    style={style}
                    className="fc-event-content w-full h-full flex items-center relative group"
                    title={tooltipText}
                >
                    {title}

                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                        <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                            <div className="font-semibold">{title}</div>
                            <div> {startTime} - {endTime}</div>
                            <div><FaLocationDot /> {location}</div>
                            <div>Status: {status}</div>
                            {!canDrag && (
                                <div className="text-yellow-300">Hanya bisa dilihat</div>
                            )}
                        </div>
                        <div className="w-3 h-3 bg-gray-900 transform rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
                    </div>
                </div>
            );
        }

        return (
            <div style={style} className="fc-event-content p-1 w-full h-full">
                <div className="font-semibold text-sm leading-tight">{title}</div>
                <div className="text-xs font-medium text-gray-700 mt-1 flex items-center gap-1">
                    <IoIosTime /> {startTime} - {endTime}
                </div>
                {location && (
                    <div className="text-xs opacity-80 mt-1 flex items-center gap-1">
                        <FaLocationDot /> {location}
                    </div>
                )}
                <div className="text-[10px] italic opacity-70 capitalize mt-1">
                    Status: {status}
                </div>
                {!canDrag && (
                    <div className="text-[10px] text-yellow-600 mt-1">
                        ⚠️ Hanya bisa dilihat
                    </div>
                )}
            </div>
        );
    };

    // Custom calendar config TANPA dayMinHeight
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
                    editable={editable}
                    eventClick={handleEventClick} // PERBAIKAN: Gunakan handler kita langsung
                    eventDrop={handleEventDrop}
                    eventResize={handleEventResize}
                    dateClick={handleDateClick}
                    datesSet={handleDatesSet}
                    eventAllow={eventAllow}
                    selectAllow={selectAllow}
                    dayCellDidMount={dayCellDidMount}
                    dayHeaderDidMount={dayHeaderDidMount}
                    eventDidMount={eventDidMount}
                    viewDidMount={forceApplyDisabledStyles}
                    eventStartEditable={true}
                    eventDurationEditable={false}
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
import { useState, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import idLocale from '@fullcalendar/core/locales/id';

// Import komponen yang sudah ada
import StatsCard from '@/Components/Calendar/StatsCard';
import StatusBadge from '@/Components/Calendar/StatusBadge';
import EventDetailModal from './Partials/DetailModal';

export default function JadwalRapatIndex({
    auth,
    meetings,
    currentYear,
    isAdmin
}) {
    const calendarRef = useRef(null);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    // Simple event handlers
    const handleEventClick = (clickInfo) => {
        if (isDragging) return; // Prevent click during drag

        const event = clickInfo.event;
        setSelectedEvent({
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            ...event.extendedProps
        });
        setShowDetailModal(true);
    };

    const handleDateSelect = (selectInfo) => {
        if (!isAdmin) return;

        selectInfo.view.calendar.unselect();

        // Untuk sementara, kita nonaktifkan create modal
        console.log('Create meeting functionality disabled for now');
        // Nantinya di sini bisa membuka modal create
    };

    // Improved drag & drop handler
    const handleEventDrop = async (dropInfo) => {
        if (!isAdmin) {
            dropInfo.revert();
            return;
        }

        const event = dropInfo.event;

        try {
            if (confirm(`Pindahkan "${event.title}" ke tanggal baru?`)) {
                // Gunakan endpoint khusus untuk drag & drop
                await router.patch(route('rapat.update.schedule', event.id), {
                    start_at: event.start.toISOString(),
                    end_at: event.end ? event.end.toISOString() : null,
                }, {
                    preserveScroll: true,
                    onError: (errors) => {
                        console.error('Error updating schedule:', errors);
                        dropInfo.revert();
                        alert('Gagal memindahkan rapat. Silakan coba lagi.');
                    }
                });
            } else {
                dropInfo.revert();
            }
        } catch (error) {
            console.error('Drag drop error:', error);
            dropInfo.revert();
        }
    };
    // Improved event resize handler
    const handleEventResize = async (resizeInfo) => {
        if (!isAdmin) {
            resizeInfo.revert();
            return;
        }

        const event = resizeInfo.event;

        try {
            if (confirm(`Ubah durasi "${event.title}"?`)) {
                await router.put(route('rapat.update', event.id), {
                    start_at: event.start.toISOString(),
                    end_at: event.end ? event.end.toISOString() : null,
                }, {
                    preserveScroll: true,
                    onError: (errors) => {
                        console.error('Error resizing event:', errors);
                        resizeInfo.revert();
                        alert('Gagal mengubah durasi rapat. Silakan coba lagi.');
                    }
                });
            } else {
                resizeInfo.revert();
            }
        } catch (error) {
            console.error('Resize error:', error);
            resizeInfo.revert();
        }
    };

    // Simple event content - hanya judul dan waktu
    const renderEventContent = (eventInfo) => {
        const { event } = eventInfo;
        const props = event.extendedProps;

        return (
            <div className={`event-content-simple ${props.status === 'dibatalkan' ? 'event-cancelled' : ''}`}>
                <div className="event-time-simple">{eventInfo.timeText}</div>
                <div className="event-title-simple">{event.title}</div>
            </div>
        );
    };

    // Calculate stats
    const stats = {
        total: meetings.length,
        scheduled: meetings.filter(m => m.extendedProps?.status === 'terjadwal').length,
        completed: meetings.filter(m => m.extendedProps?.status === 'selesai').length,
        draft: meetings.filter(m => m.extendedProps?.status === 'draft').length,
        cancelled: meetings.filter(m => m.extendedProps?.status === 'dibatalkan').length,
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Jadwal Rapat</h2>
                        <p className="text-gray-600">Kelola jadwal rapat DPRD Kota Gorontalo</p>
                    </div>
                    {/* Tombol Buat Rapat sementara dinonaktifkan */}
                    {/* {isAdmin && (
                        <button
                            onClick={() => console.log('Create meeting modal will open here')}
                            className="bg-[#F6C000] hover:bg-[#e0b000] text-black font-semibold px-6 py-3 rounded-lg shadow-md transition-colors"
                        >
                            + Buat Rapat
                        </button>
                    )} */}
                </div>
            }
        >
            <Head title="Jadwal Rapat" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                        <StatsCard label="Total Rapat" value={stats.total} color="gray" />
                        <StatsCard label="Terjadwal" value={stats.scheduled} color="blue" />
                        <StatsCard label="Selesai" value={stats.completed} color="green" />
                        <StatsCard label="Draft" value={stats.draft} color="yellow" />
                        <StatsCard label="Dibatalkan" value={stats.cancelled} color="red" />
                    </div>

                    {/* Legend */}
                    <div className="mb-6 flex flex-wrap gap-4 p-4 bg-white rounded-lg shadow-sm border">
                        <span className="text-sm font-semibold text-gray-700">Status:</span>
                        <StatusBadge status="draft" />
                        <StatusBadge status="terjadwal" />
                        <StatusBadge status="selesai" />
                        <StatusBadge status="dibatalkan" />
                    </div>

                    {/* Calendar Container */}
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                        <div className="p-1">
                            <FullCalendar
                                ref={calendarRef}
                                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                                initialView="dayGridMonth"
                                locale={idLocale}
                                headerToolbar={{
                                    left: 'prev,next today',
                                    center: 'title',
                                    right: 'dayGridMonth,timeGridWeek,timeGridDay'
                                }}
                                buttonText={{
                                    today: 'Hari Ini',
                                    month: 'Bulan',
                                    week: 'Minggu',
                                    day: 'Hari'
                                }}
                                events={meetings}
                                editable={isAdmin}
                                selectable={isAdmin}
                                selectMirror={true}
                                eventClick={handleEventClick}
                                select={handleDateSelect}
                                eventDrop={handleEventDrop}
                                eventResize={handleEventResize}
                                eventContent={renderEventContent}
                                height="auto"
                                dayMaxEvents={2}
                                dayMaxEventRows={true}
                                fixedWeekCount={false}
                                businessHours={{
                                    daysOfWeek: [1, 2, 3, 4, 5],
                                    startTime: '07:00',
                                    endTime: '18:00',
                                }}
                                eventClassNames={(arg) => {
                                    const status = arg.event.extendedProps.status;
                                    return `event-status-${status}`;
                                }}
                                nowIndicator={true}
                                // Performance optimizations
                                eventDragMinDistance={5} // Minimal drag distance
                                dragRevertDuration={200} // Revert animation duration
                                dragScroll={true} // Enable drag scrolling
                                // View optimizations
                                views={{
                                    dayGridMonth: {
                                        dayMaxEvents: 2,
                                        dayMaxEventRows: 2,
                                        eventMinHeight: 25 // Minimal event height
                                    },
                                    timeGridWeek: {
                                        slotMinTime: '06:00:00',
                                        slotMaxTime: '22:00:00',
                                        allDaySlot: false
                                    },
                                    timeGridDay: {
                                        slotMinTime: '06:00:00',
                                        slotMaxTime: '22:00:00',
                                        allDaySlot: false
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail Modal */}
            {showDetailModal && selectedEvent && (
                <EventDetailModal
                    event={selectedEvent}
                    isAdmin={isAdmin}
                    onClose={() => setShowDetailModal(false)}
                />
            )}
        </DashboardLayout>
    );
}
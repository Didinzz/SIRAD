// resources/js/Pages/Rapat/Partials/Config/calendarConfig.js
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

export const calendarConfig = {
    views: {
        timeGridWeek: {
            dayHeaderFormat: {
                weekday: 'long',
                day: 'numeric',
                month: 'short'
            },
            slotDuration: '00:30:00',
            slotLabelFormat: {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            },
            eventTimeFormat: {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            },
            // Tambahkan config untuk membatasi drag
            eventDragMinDistance: 10, // Minimum drag distance
            snapDuration: '24:00:00', // Snap to whole days
        },
        timeGridDay: {
            slotDuration: '00:30:00',
            slotLabelFormat: {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            },
            eventTimeFormat: {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            },
            // Tambahkan config untuk membatasi drag
            eventDragMinDistance: 10,
            snapDuration: '24:00:00',
        }
    },
    // Config global untuk event dragging
    eventDragMinDistance: 10,
    snapDuration: '24:00:00',
    dragScroll: true,
    eventMinHeight: 25,
};

export const commonCalendarProps = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: "dayGridMonth",
    initialDate: new Date(),
    locale: "id",
    height: "auto",
    headerToolbar: false,
    buttonText: {
        today: "Hari ini",
        month: "Bulan",
        week: "Minggu",
        day: "Hari",
    },
    firstDay: 1,
    slotMinTime: "09:00:00",
    slotMaxTime: "17:00:00",
    nowIndicator: true,
    allDaySlot: false,
    dayMaxEvents: 3,
    dayMaxEventRows: 4,
    moreLinkClick: "popover",
    moreLinkContent: (args) => `+${args.num} lebih banyak`,
    editable: false,
    selectable: false,
    eventResizableFromStart: true,
    // 🔥 HAPUS timeZone: 'Asia/Makassar' - biarkan menggunakan local
};
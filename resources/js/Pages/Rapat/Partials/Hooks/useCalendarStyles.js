import { useEffect } from 'react';
import { calendarStyles } from '../eventStyles';

// Tambahkan CSS untuk tinggi yang lebih baik
const customCalendarStyles = `
${calendarStyles}

/* Tinggi untuk day cells di month view */
.fc .fc-daygrid-day-frame {
  min-height: 100px !important;
  height: auto !important;
}

.fc .fc-daygrid-day {
  min-height: 100px !important;
}

.fc .fc-daygrid-day-number {
  padding: 8px 4px !important;
  font-size: 14px !important;
  font-weight: 500 !important;
}

.fc .fc-timegrid-slot-label {
  padding: 8px 4px !important;
}

.fc .fc-timegrid-slot {
  height: 60px !important;
}

/* Untuk week view - tinggi row */
.fc .fc-timegrid-axis-frame {
  min-height: 60px !important;
}

.fc .fc-timegrid-body {
  min-height: 400px !important;
}

/* Untuk day view */
.fc .fc-timegrid-cols {
  min-height: 500px !important;
}
`;

export function useCalendarStyles() {
    useEffect(() => {
        const styleElement = document.createElement('style');
        styleElement.textContent = calendarStyles;
        document.head.appendChild(styleElement);
        return () => document.head.removeChild(styleElement);
    }, []);
}

export function useForceApplyDisabledStyles(calendarRef, events) {
    // Kita hanya gunakan ini untuk menandai class, tidak perlu inject style inline yang agresif
    const forceApplyDisabledStyles = () => {
        // FullCalendar sudah otomatis memberi class .fc-day-past dll.
        // Kita biarkan CSS di eventStyles.js yang bekerja (via ::before element).
        // Jadi fungsi ini sebenarnya bisa kosong atau dihapus jika CSS sudah kuat.

        // Tapi jika Anda ingin memastikan element event bersih:
        const calendarEvents = document.querySelectorAll('.fc-event');
        calendarEvents.forEach(event => {
            // Pastikan tidak ada style inline yang mengganggu
            event.style.removeProperty('pointer-events');
        });
    };

    useEffect(() => {
        const calendarElement = calendarRef.current?.getApi()?.el;
        if (!calendarElement) return;
        const observer = new MutationObserver(forceApplyDisabledStyles);
        observer.observe(calendarElement, { childList: true, subtree: true });
        forceApplyDisabledStyles();
        return () => observer.disconnect();
    }, [calendarRef, events]);

    return { forceApplyDisabledStyles };
}
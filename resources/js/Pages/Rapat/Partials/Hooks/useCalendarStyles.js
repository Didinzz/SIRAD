// resources/js/Pages/Rapat/Partials/Hooks/useCalendarStyles.js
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
        styleElement.textContent = customCalendarStyles;
        document.head.appendChild(styleElement);

        return () => {
            document.head.removeChild(styleElement);
        };
    }, []);
}

export function useForceApplyDisabledStyles(calendarRef, events) {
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

            const events = document.querySelectorAll('.fc-event');
            events.forEach(event => {
                event.style.setProperty('background', 'none', 'important');
                event.style.setProperty('border', 'none', 'important');
            });
        });
    };

    useEffect(() => {
        const calendarElement = calendarRef.current?.getApi()?.el;
        if (!calendarElement) return;

        const observer = new MutationObserver(() => {
            forceApplyDisabledStyles();
        });

        observer.observe(calendarElement, {
            childList: true,
            subtree: true,
        });

        forceApplyDisabledStyles();
        return () => observer.disconnect();
    }, [calendarRef, events]);

    return { forceApplyDisabledStyles };
}
// resources/js/Pages/Rapat/Partials/eventStyles.js

// Fungsi untuk mendapatkan class name berdasarkan status
export function getEventClassNames(status) {
    return `fc-event-custom fc-event-${status}`;
}

// Fungsi untuk mendapatkan style inline
export function getEventStyle(status, viewType = 'month') {
    const base = {
        borderRadius: '6px',
        border: 'none',
        fontSize: viewType === 'month' ? '0.8rem' : '0.9rem',
        fontWeight: 600,
        color: '#111827',
        padding: viewType === 'month' ? '2px 5px' : '4px 8px',
        display: 'block',
        width: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: viewType === 'month' ? 'nowrap' : 'normal',
        minHeight: viewType === 'month' ? 'auto' : '60px',
    };

    switch (status) {
        case 'draft':
            return {
                ...base,
                backgroundColor: 'rgba(156, 163, 175, 0.9)',
                border: '1px solid rgba(156, 163, 175, 0.9)',
                color: '#1f2937',
            };
        case 'terjadwal':
            return {
                ...base,
                backgroundColor: 'rgba(246, 192, 0, 0.9)',
                border: '1px solid rgba(246, 192, 0, 0.9)',
                color: '#1f2937',
            };
        case 'selesai':
            return {
                ...base,
                backgroundColor: 'rgba(22, 163, 74, 0.9)',
                border: '1px solid rgba(22, 163, 74, 0.9)',
                color: '#ffffff',
            };
        case 'dibatalkan':
            return {
                ...base,
                backgroundColor: 'rgba(220, 38, 38, 0.9)',
                border: '1px solid rgba(220, 38, 38, 0.9)',
                color: '#ffffff',
                textDecoration: 'line-through',
            };
        default:
            return {
                ...base,
                backgroundColor: 'rgba(156, 163, 175, 0.9)',
                border: '1px solid rgba(156, 163, 175, 0.9)',
            };
    }
}

// CSS untuk override FullCalendar default styles
export const calendarStyles = `
    /* Reset FullCalendar default styles */
    .fc-event {
        background: none !important;
        border: none !important;
    }
    
    .fc-event .fc-event-main {
        background: inherit !important;
        border: inherit !important;
    }
    
    .fc-daygrid-event {
        background: inherit !important;
        border: inherit !important;
    }
    
    .fc-timegrid-event {
        background: inherit !important;
        border: inherit !important;
    }
    
    .fc-event-main-frame {
        background: inherit !important;
    }
    
    /* Custom event classes */
    .fc-event-custom {
        border-radius: 6px !important;
        border: none !important;
        font-weight: 600 !important;
        display: block !important;
        width: 100% !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
    }
    
    .fc-event-draft {
        background-color: rgba(156, 163, 175, 0.9) !important;
        border: 1px solid rgba(156, 163, 175, 0.9) !important;
        color: #1f2937 !important;
    }
    
    .fc-event-terjadwal {
        background-color: rgba(246, 192, 0, 0.9) !important;
        border: 1px solid rgba(246, 192, 0, 0.9) !important;
        color: #1f2937 !important;
    }
    
    .fc-event-selesai {
        background-color: rgba(22, 163, 74, 0.9) !important;
        border: 1px solid rgba(22, 163, 74, 0.9) !important;
        color: #ffffff !important;
    }
    
    .fc-event-dibatalkan {
        background-color: rgba(220, 38, 38, 0.9) !important;
        border: 1px solid rgba(220, 38, 38, 0.9) !important;
        color: #ffffff !important;
        text-decoration: line-through !important;
    }
    
    /* Style untuk draggable events */
    .fc-event-draggable {
        cursor: move !important;
        transition: transform 0.2s, box-shadow 0.2s !important;
    }
    
    .fc-event-draggable:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1) !important;
    }
    
    /* Style untuk non-draggable events */
    .fc-event-non-draggable {
        cursor: pointer !important;
        opacity: 0.85 !important;
    }
    
    .fc-event-non-draggable:hover {
        opacity: 1 !important;
    }
    
    /* Indicator untuk events yang tidak bisa dipindah */
    .fc-event-non-draggable::after {
        content: '🔒';
        position: absolute;
        top: 2px;
        right: 4px;
        font-size: 10px;
        opacity: 0.6;
        pointer-events: none;
    }
    
    /* Style untuk +more link */
    .fc-more-link {
        background-color: #f3f4f6 !important;
        border: 1px dashed #d1d5db !important;
        color: #6b7280 !important;
        font-size: 0.75rem !important;
        padding: 2px 4px !important;
        border-radius: 4px !important;
    }
    
    .fc-more-link:hover {
        background-color: #e5e7eb !important;
        color: #374151 !important;
    }
    
    /* Fix untuk event di month view */
    .fc-daygrid-event-harness .fc-event-custom {
        font-size: 0.8rem !important;
        padding: 2px 5px !important;
        white-space: nowrap !important;
        min-height: auto !important;
    }
    
    /* Fix untuk event di week/day view */
    .fc-timegrid-event .fc-event-custom {
        font-size: 0.9rem !important;
        padding: 4px 8px !important;
        white-space: normal !important;
        min-height: 60px !important;
    }
`;
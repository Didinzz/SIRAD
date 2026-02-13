export function getEventClassNames(status) {
    return `fc-event-custom fc-event-${status}`;
}

export function getEventStyle(status, viewType = 'month') {
    const base = {
        borderRadius: '4px',
        border: 'none',
        fontSize: viewType === 'month' ? '0.75rem' : '0.85rem',
        fontWeight: 600,
        color: '#111827',
        padding: viewType === 'month' ? '4px 4px' : '4px 8px',
        display: 'block',
        width: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: viewType === 'month' ? 'nowrap' : 'normal',
        minHeight: viewType === 'month' ? 'auto' : '100%',
    };

    const colors = {
        draft: { bg: 'rgba(156, 163, 175, 0.9)', border: 'rgba(156, 163, 175, 0.9)', text: '#1f2937' },
        terjadwal: { bg: 'rgba(246, 192, 0, 0.9)', border: 'rgba(246, 192, 0, 0.9)', text: '#1f2937' },
        selesai: { bg: 'rgba(22, 163, 74, 0.9)', border: 'rgba(22, 163, 74, 0.9)', text: '#ffffff' },
        dibatalkan: { bg: 'rgba(220, 38, 38, 0.9)', border: 'rgba(220, 38, 38, 0.9)', text: '#ffffff', dec: 'line-through' }
    };

    const theme = colors[status] || colors.draft;

    return {
        ...base,
        backgroundColor: theme.bg,
        border: `1px solid ${theme.border}`,
        color: theme.text,
        textDecoration: theme.dec || 'none',
    };
}

export const calendarStyles = `
    /* 1. RESET EVENT (Agar bisa Klik & Drag) */
    .fc-event {
        cursor: pointer;
        z-index: 50 !important;
    }

    /* 2. BACKGROUND TANGGAL (Wajib auto agar bisa terima drop) */
    .fc-daygrid-day-frame, 
    .fc-day {
        pointer-events: auto !important;
    }

    /* 3. STYLE TANGGAL LEWAT (DISABLE) */
    .fc-day-past-custom {
        background-color: #f3f4f6 !important; /* Warna Abu */
        opacity: 0.7;
    }

    /* --- [SOLUSI ANDA] MATIKAN HOVER DI TANGGAL LEWAT --- */
    /* Saat mouse di atas tanggal lewat, background JANGAN berubah */
    .fc-day-past-custom:hover,
    .fc-day-past-custom .fc-daygrid-day-frame:hover {
        background-color: #f3f4f6 !important; /* Tetap warna abu, jangan jadi kuning/biru */
        cursor: default !important; /* Kursor panah biasa, bukan tangan */
    }

    /* 4. STYLE WEEKEND */
    .fc-day-weekend-custom {
        background-image: repeating-linear-gradient(45deg, #f9fafb, #f9fafb 10px, #f3f4f6 10px, #f3f4f6 20px) !important;
    }

    /* 5. VISUAL DRAG */
    .fc-event-dragging {
        opacity: 0.8 !important;
        z-index: 9999 !important;
        transform: scale(1.05);
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
    }

    /* Helper styles */
    .fc-event-main { background: transparent !important; border: none !important; padding: 0 !important; }
    .fc-daygrid-day-frame { min-height: 140px !important; }
    .fc-timegrid-slot { height: 3.5em !important; }
    .fc-col-header-cell-cushion { padding: 10px !important; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .fc-daygrid-day-top { padding: 8px !important; }
    .fc-daygrid-day-number { font-size: 1rem; font-weight: 500; color: #374151; }
`;
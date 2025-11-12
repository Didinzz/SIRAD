// resources/js/Pages/Rapat/Partials/Utils.jsx
import { useMemo } from 'react';

export function cx(...xs) {
    return xs.filter(Boolean).join(' ');
}

// Di Utils.jsx, pastikan normalization handling waktu
export function useNormalizedEvents(meetings) {
    return useMemo(() => {
        if (!Array.isArray(meetings)) return [];

        return meetings.map((ev) => {
            // Pastikan start dan end ada dan valid
            const start = ev.start ? new Date(ev.start) : new Date();
            const end = ev.end ? new Date(ev.end) : new Date(start.getTime() + 60 * 60 * 1000); // Default 1 jam

            const normalizedEvent = {
                id: String(ev.id),
                title: ev.title || 'No Title',
                start: start.toISOString(),
                end: end.toISOString(),
                extendedProps: {
                    ...ev.extendedProps, // Include semua extendedProps dari backend
                    status: ev.extendedProps?.status || 'draft',
                    location: ev.extendedProps?.location || '',
                    notulis_id: ev.extendedProps?.notulis_id || null,
                    notulis_name: ev.extendedProps?.notulis_name || '',
                    description: ev.extendedProps?.description || '',
                    jenis: ev.extendedProps?.jenis || '',
                    confidentiality: ev.extendedProps?.confidentiality || 'terbuka',
                    peserta_groups: ev.extendedProps?.peserta_groups || [],
                },
                allDay: false // Force timed events
            };

            normalizedEvent.status = normalizedEvent.extendedProps.status;
            normalizedEvent.location = normalizedEvent.extendedProps.location;

            return normalizedEvent;
        });
    }, [meetings]);
}
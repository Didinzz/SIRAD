import { useMemo } from 'react';

export function cx(...xs) {
    return xs.filter(Boolean).join(' ');
}

/** Normalisasi event agar aman dipakai FullCalendar */
export function useNormalizedEvents(meetings) {
    return useMemo(() => {
        if (!Array.isArray(meetings)) return [];
        return meetings.map((ev) => ({
            ...ev,
            id: String(ev.id ?? ev.uuid ?? ev.code ?? Math.random()),
            start: ev.start,
            end: ev.end,
        }));
    }, [meetings]);
}

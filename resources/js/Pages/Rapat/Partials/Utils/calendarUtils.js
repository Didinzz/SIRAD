// resources/js/Pages/Rapat/Partials/Utils/calendarUtils.js
export function normalizeDate(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function isDateSelectable(date, today) {
    const normalized = normalizeDate(date);
    const dayOfWeek = normalized.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isPast = normalized < today;
    return !(isWeekend || isPast);
}

export function getDayCellConfig(date, today) {
    const normalized = normalizeDate(date);
    const dayOfWeek = normalized.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isPast = normalized < today;
    const disabled = isWeekend || isPast;

    let title = 'Klik untuk membuat jadwal';
    if (isWeekend) {
        title = 'Weekend - Tidak dapat membuat jadwal';
    } else if (isPast) {
        title = 'Tanggal lampau - Tidak dapat membuat jadwal';
    }

    return {
        disabled,
        isWeekend,
        isPast,
        title
    };
}
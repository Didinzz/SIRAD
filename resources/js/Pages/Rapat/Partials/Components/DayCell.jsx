// resources/js/Pages/Rapat/Partials/components/DayCell.jsx
import React from 'react';
import { getDayCellConfig } from '../Utils/calendarUtils';

export function useDayCellMount(date, today) {
    const config = getDayCellConfig(date, today);

    const dayCellDidMount = (arg) => {
        const { el } = arg;
        el.classList.remove('fc-day-disabled', 'fc-day-weekend', 'fc-day-past');
        el.style.removeProperty('background');
        el.style.removeProperty('background-color');
        el.style.removeProperty('opacity');
        el.style.removeProperty('pointer-events');
        el.style.removeProperty('cursor');

        if (config.disabled) {
            el.classList.add('fc-day-disabled');
            if (config.isWeekend) el.classList.add('fc-day-weekend');
            if (config.isPast) el.classList.add('fc-day-past');

            el.style.setProperty('pointer-events', 'none', 'important');
            el.style.setProperty('cursor', 'not-allowed', 'important');
        } else {
            el.style.setProperty('pointer-events', 'auto', 'important');
            el.style.setProperty('cursor', 'pointer', 'important');
        }

        el.title = config.title;
    };

    return { dayCellDidMount, config };
}

export function DayHeader({ arg }) {
    const { el, date } = arg;
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        el.classList.add('fc-weekend-header');
    }
}
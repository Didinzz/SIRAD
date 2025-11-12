// resources/js/Pages/Rapat/Partials/components/EventContent.jsx
import React from 'react';
import { getEventStyle } from '../eventStyles';
import { FaLocationDot } from 'react-icons/fa6';

export default function EventContent({ info, currentView }) {
    const { event } = info;
    const title = event.title || 'No Title';
    const status = event.extendedProps?.status || event.status || 'draft';
    const location = event.extendedProps?.location || event.location || '';

    const isMonthView = currentView === 'dayGridMonth';
    const style = getEventStyle(status, isMonthView ? 'month' : 'week');

    if (isMonthView) {
        return (
            <div
                style={style}
                className="fc-event-content w-full h-full flex items-center"
                data-status={status}
            >
                {title}
            </div>
        );
    }

    return (
        <div
            style={style}
            className="fc-event-content p-1 w-full h-full"
            data-status={status}
        >
            <div className="font-semibold text-sm leading-tight">{title}</div>
            {location && (
                <div className="text-xs opacity-80 mt-1 flex items-center gap-1"><FaLocationDot /> {location}</div>
            )}
            <div className="text-[10px] italic opacity-70 capitalize mt-1">
                Status: {status}
            </div>
        </div>
    );
}
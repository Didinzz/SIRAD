import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaCalendarCheck, FaClock, FaMapMarkerAlt, FaTag } from 'react-icons/fa';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaUsers } from 'react-icons/fa6';

export default function Agenda({ agendaData }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const onDateClick = (day) => setSelectedDate(day);

    // Render Calendar Cells
    const renderCells = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        while (day <= endDate) {
            for (let i = 0; i < 7; i++) {
                formattedDate = format(day, "d");
                const cloneDay = day;

                // Cek apakah ada event di tanggal ini
                const dateKey = format(day, 'yyyy-MM-dd');
                const hasEvent = agendaData && agendaData[dateKey];

                days.push(
                    <div
                        className={`relative aspect-square flex items-center justify-center text-sm font-semibold rounded-xl cursor-pointer transition-all duration-300 border-2 border-transparent
                            ${!isSameMonth(day, monthStart) ? "text-gray-300" : "text-gray-700"}
                            ${isSameDay(day, selectedDate) ? "bg-gradient-to-br from-yellow-400 to-yellow-500 text-white shadow-lg shadow-yellow-500/30 scale-105 font-bold" : "hover:bg-white hover:border-yellow-400 hover:shadow-md hover:scale-110"}
                            ${hasEvent ? "after:content-[''] after:absolute after:bottom-1.5 after:w-1.5 after:h-1.5 after:bg-yellow-500 after:rounded-full" : ""}
                            ${isSameDay(day, selectedDate) && hasEvent ? "after:bg-white" : ""}
                        `}
                        key={day}
                        onClick={() => onDateClick(cloneDay)}
                    >
                        <span className="relative z-10">{formattedDate}</span>
                    </div>
                );
                day = addDays(day, 1);
            }
            rows.push(<div className="grid grid-cols-7 gap-2 mb-2" key={day}>{days}</div>);
            days = [];
        }
        return <div className="mb-8">{rows}</div>;
    };

    // Get events for selected date
    const selectedDateKey = format(selectedDate, 'yyyy-MM-dd');
    const selectedEvents = agendaData[selectedDateKey] || [];


    return (
        <section id="agenda" className="py-32 bg-white relative">
            <div className="max-w-7xl mx-auto px-6">
                {/* Section Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-full text-yellow-700 font-bold text-xs uppercase tracking-wider mb-4">
                        <FaCalendarCheck /> Agenda Rapat
                    </div>
                    <h2 className="font-space font-black text-4xl lg:text-5xl text-gray-900 mb-4">Kalender Kegiatan DPRD</h2>
                    <p className="text-xl text-gray-500 max-w-2xl mx-auto">Pilih tanggal untuk melihat agenda rapat dan kegiatan secara detail.</p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 mt-12">
                    {/* Calendar Wrapper */}
                    <div className="bg-white border-2 border-gray-100 rounded-3xl p-8 shadow-2xl shadow-gray-200/50 hover:border-yellow-400 transition-all duration-500">
                        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
                            <button onClick={prevMonth} className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-yellow-400 hover:text-white transition-all"><FaChevronLeft /></button>
                            <h3 className="font-space font-bold text-2xl text-gray-900">{format(currentMonth, 'MMMM yyyy', { locale: id })}</h3>
                            <button onClick={nextMonth} className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-yellow-400 hover:text-white transition-all"><FaChevronRight /></button>
                        </div>

                        {/* Weekdays */}
                        <div className="grid grid-cols-7 gap-2 mb-4">
                            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => (
                                <div key={d} className="text-center text-xs font-bold text-gray-400 uppercase tracking-wider py-2">{d}</div>
                            ))}
                        </div>

                        {renderCells()}

                        <div className="flex items-center gap-6 pt-6 border-t border-gray-100">
                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
                                <div className="w-3 h-3 rounded-full bg-yellow-500"></div> Ada Agenda
                            </div>
                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
                                <div className="w-3 h-3 rounded-full bg-gray-300"></div> Kosong
                            </div>
                        </div>
                    </div>

                    {/* Timeline Wrapper */}
                    <div className="bg-white border-2 border-gray-100 rounded-3xl shadow-2xl shadow-gray-200/50 h-[600px] overflow-y-auto custom-scrollbar relative">
                        <div className="flex items-center justify-between mb-10 py-6 border-b border-gray-100 sticky top-0 bg-white z-30 shadow-sm px-8">
                            <div className="flex items-center gap-4">
                                <div className="font-space font-black text-5xl text-gray-900 leading-none">{format(selectedDate, 'd')}</div>
                                <div className="text-lg font-bold text-gray-500 uppercase tracking-wide">{format(selectedDate, 'MMMM yyyy', { locale: id })}</div>
                            </div>
                            <div className="px-4 py-2 bg-yellow-50 text-yellow-700 font-bold rounded-full text-sm flex items-center gap-2">
                                <FaCalendarCheck /> {selectedEvents.length} Agenda
                            </div>
                        </div>

                        <div className="relative space-y-8 pl-8 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-yellow-400 before:to-gray-200 px-8 ml-8">
                            {selectedEvents.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-4xl text-gray-300">
                                        <FaCalendarCheck />
                                    </div>
                                    <p className="text-gray-500 font-medium">Tidak ada agenda pada tanggal ini.</p>
                                </div>
                            ) : (
                                selectedEvents.map((event, idx) => (
                                    <div key={idx} className="relative">
                                        <div className="absolute -left-[41px] top-0 w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-yellow-500/30 z-10 px-5">
                                            {/* <FaClock /> */}
                                            {event.time}
                                        </div>
                                        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 hover:bg-white hover:border-yellow-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h4 className="font-space font-bold text-lg text-gray-900 mb-1 group-hover:text-yellow-600 transition-colors">{event.title}</h4>
                                                    <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-2">
                                                        {/* <span className="flex items-center gap-1.5"><FaClock className="text-yellow-500" /> {event.time} WITA</span> */}
                                                        <span className="flex items-center gap-1.5"><FaMapMarkerAlt className="text-yellow-500" /> {event.location}</span>
                                                        <span className="flex items-center gap-1.5"><FaUsers className="text-yellow-500" /> {event.participants}</span>
                                                    </div>
                                                </div>
                                                <div className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-600 flex items-center gap-1.5 whitespace-nowrap">
                                                    <FaTag className="text-yellow-500" /> {event.category}
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-600 leading-relaxed">{event.description}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
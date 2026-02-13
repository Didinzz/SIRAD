import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaCalendarCheck, FaClock, FaMapMarkerAlt, FaTag } from 'react-icons/fa';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaUsers } from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';

export default function Agenda({ agendaData }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const onDateClick = (day) => setSelectedDate(day);

    const renderCells = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const rows = [];
        let days = [];
        let day = startDate;

        while (day <= endDate) {
            for (let i = 0; i < 7; i++) {
                const cloneDay = day;
                const dateKey = format(day, 'yyyy-MM-dd');
                const hasEvent = agendaData && agendaData[dateKey];
                const formattedDate = format(day, "d");

                days.push(
                    <motion.div
                        key={day.toString()}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative aspect-square flex items-center justify-center text-sm font-bold rounded-xl cursor-pointer transition-all duration-300 border-2 border-transparent
                            ${!isSameMonth(day, monthStart) ? "text-gray-200" : "text-gray-700"}
                            ${isSameDay(day, selectedDate)
                                ? "bg-gradient-to-br from-yellow-400 to-yellow-500 text-white shadow-lg shadow-yellow-500/30 font-black border-white"
                                : "hover:bg-yellow-50 hover:border-yellow-200"}
                            ${hasEvent ? "after:content-[''] after:absolute after:bottom-2 after:w-1 after:h-1 after:bg-yellow-500 after:rounded-full" : ""}
                            ${isSameDay(day, selectedDate) && hasEvent ? "after:bg-white" : ""}
                        `}
                        onClick={() => onDateClick(cloneDay)}
                    >
                        <span className="relative z-10">{formattedDate}</span>
                    </motion.div>
                );
                day = addDays(day, 1);
            }
            rows.push(<div className="grid grid-cols-7 gap-2" key={day.toString()}>{days}</div>);
            days = [];
        }
        return <div className="space-y-2">{rows}</div>;
    };

    const selectedDateKey = format(selectedDate, 'yyyy-MM-dd');
    const selectedEvents = agendaData[selectedDateKey] || [];

    // Varian Animasi Reusable
    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    };

    const fadeInLeft = {
        hidden: { opacity: 0, x: -40 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.7 } }
    };

    const fadeInRight = {
        hidden: { opacity: 0, x: 40 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.7 } }
    };

    return (
        <section id="agenda" className="py-32 bg-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-50 rounded-full blur-3xl -mr-48 -mt-48 opacity-50"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Header Section */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.3 }}
                    variants={fadeInUp}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-full text-yellow-600 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">
                        <FaCalendarCheck /> Agenda Kegiatan
                    </div>
                    <h2 className="font-black text-4xl lg:text-5xl text-gray-800 mb-4 tracking-tighter">
                        Kalender Kerja <span className="text-yellow-500 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-500">DPRD</span>
                    </h2>
                    <p className="text-lg text-gray-500 max-w-2xl mx-auto font-medium">
                        Pantau jadwal rapat, kunjungan kerja, dan agenda resmi legislatif lainnya secara transparan.
                    </p>
                </motion.div>

                <div className="grid lg:grid-cols-2 gap-12 items-start">
                    {/* Left: Calendar */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.2 }}
                        variants={fadeInLeft}
                        className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.05)]"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-black text-2xl text-gray-800 tracking-tight">
                                {format(currentMonth, 'MMMM yyyy', { locale: id })}
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={prevMonth} className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-yellow-400 hover:text-white transition-all shadow-sm"><FaChevronLeft size={12} /></button>
                                <button onClick={nextMonth} className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-yellow-400 hover:text-white transition-all shadow-sm"><FaChevronRight size={12} /></button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-2 mb-6 text-center">
                            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => (
                                <div key={d} className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{d}</div>
                            ))}
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentMonth.toString()}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.3 }}
                            >
                                {renderCells()}
                            </motion.div>
                        </AnimatePresence>

                        <div className="flex items-center gap-6 pt-8 mt-4 border-t border-gray-50">
                            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                <div className="w-2 h-2 rounded-full bg-yellow-500"></div> Ada Agenda
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                <div className="w-2 h-2 rounded-full bg-gray-200"></div> Kosong
                            </div>
                        </div>
                    </motion.div>

                    {/* Right: Timeline */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.2 }}
                        variants={fadeInRight}
                        className="bg-gray-50/50 rounded-[32px] border border-gray-100 p-2 md:p-6 h-[600px] overflow-hidden flex flex-col relative group"
                    >
                        <div className="p-6 border-b border-gray-100 bg-white/50 backdrop-blur-md rounded-t-[32px] flex justify-between items-center relative z-20">
                            <div className="flex items-center gap-4">
                                <span className="text-5xl font-black text-yellow-500 tracking-tighter">{format(selectedDate, 'd')}</span>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{format(selectedDate, 'EEEE', { locale: id })}</p>
                                    <p className="text-sm font-bold text-gray-700">{format(selectedDate, 'MMMM yyyy', { locale: id })}</p>
                                </div>
                            </div>
                            <div className="px-4 py-2 bg-white border border-yellow-200 text-yellow-600 font-black rounded-2xl text-[10px] uppercase shadow-sm">
                                {selectedEvents.length} Agenda
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative">
                            <div className="absolute left-10 top-0 bottom-0 w-px bg-gradient-to-b from-yellow-400 via-yellow-200 to-transparent opacity-30"></div>

                            <AnimatePresence mode="popLayout">
                                {selectedEvents.length === 0 ? (
                                    <motion.div
                                        key="empty"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="text-center py-20"
                                    >
                                        <div className="w-16 h-16 bg-white rounded-2xl border border-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-200 shadow-sm">
                                            <FaCalendarCheck size={24} />
                                        </div>
                                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Tidak ada agenda</p>
                                    </motion.div>
                                ) : (
                                    selectedEvents.map((event, idx) => (
                                        <motion.div
                                            key={`${selectedDateKey}-${idx}`}
                                            initial={{ opacity: 0, x: 20 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: false }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="relative pl-12"
                                        >
                                            <div className="absolute left-[-1px] top-0 w-8 h-8 bg-yellow-400 text-white rounded-lg flex items-center justify-center text-[9px] font-black shadow-lg shadow-yellow-500/30 z-10 border-2 border-white">
                                                {event.time.split(':')[0]}
                                            </div>

                                            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-yellow-200 transition-all duration-300 group">
                                                <div className="flex flex-col gap-3">
                                                    <div className="flex justify-between items-start gap-4">
                                                        <h4 className="font-bold text-gray-800 group-hover:text-yellow-600 transition-colors leading-tight">
                                                            {event.title}
                                                        </h4>
                                                        <span className="flex-shrink-0 px-2 py-1 bg-gray-50 border border-gray-100 rounded-lg text-[9px] font-black text-gray-500 uppercase tracking-tighter">
                                                            {event.category}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-4">
                                                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400">
                                                            <FaClock className="text-yellow-500" /> {event.time} WITA
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400">
                                                            <FaMapMarkerAlt className="text-yellow-500" /> {event.location}
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 italic">
                                                        "{event.description}"
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
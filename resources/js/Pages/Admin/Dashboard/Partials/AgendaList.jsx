import React from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt } from 'react-icons/fa';

const AgendaList = ({ items }) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-full">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 border-b border-blue-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                        <FaCalendarAlt className="text-white" />
                    </div>
                    Agenda Akan Datang
                </h2>
                <p className="text-sm text-gray-600 mt-1">{items.length} rapat terjadwal</p>
            </div>
            <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
                {items.length === 0 ? (
                    <div className="text-center py-8">
                        <FaCalendarAlt className="mx-auto text-4xl text-gray-300 mb-3" />
                        <p className="text-gray-500">Tidak ada agenda terjadwal</p>
                    </div>
                ) : (
                    items.map(item => (
                        <div key={item.id} className="p-4 border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-white rounded-lg hover:shadow-md transition-all">
                            <p className="font-semibold text-gray-900 mb-2">{item.title}</p>
                            <div className="space-y-1.5 text-xs text-gray-600">
                                <div className="flex items-center gap-2">
                                    <FaCalendarAlt className="text-blue-500" />
                                    <span>{format(new Date(item.start_at), 'EEEE, d MMMM yyyy', { locale: id })}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <FaClock className="text-blue-500" />
                                    <span>{format(new Date(item.start_at), 'HH:mm')} WITA</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <FaMapMarkerAlt className="text-blue-500" />
                                    <span>{item.location}</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default AgendaList;
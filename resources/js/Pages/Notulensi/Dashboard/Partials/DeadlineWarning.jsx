import React from 'react';
import { FaExclamationTriangle, FaClock, FaCalendarPlus } from 'react-icons/fa';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const DeadlineWarning = ({ rapatMendesak }) => {
    if (rapatMendesak.length === 0) {
        return null;
    }

    return (
        <div className="bg-white rounded-xl border border-yellow-200 shadow-sm overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-6 border-b border-yellow-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <FaExclamationTriangle className="text-white text-lg" />
                    </div>
                    Deadline Mendekati - Perhatian!
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                    {rapatMendesak.length} rapat membutuhkan upload segera
                </p>
            </div>

            <div className="p-6">
                <div className="grid gap-4">
                    {rapatMendesak.map(rapat => {
                        const now = new Date();
                        const endDate = new Date(rapat.end_at || rapat.start_at);
                        const hoursLeft = Math.ceil((endDate - now) / (1000 * 60 * 60));

                        return (
                            <div key={rapat.id} className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                        <FaClock className="text-yellow-600 text-xl" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{rapat.title}</p>
                                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                            <span className="flex items-center gap-1">
                                                <FaCalendarPlus className="text-yellow-600" />
                                                Deadline: {format(endDate, 'd MMMM yyyy HH:mm', { locale: id })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={`text-lg font-bold ${hoursLeft <= 24 ? 'text-red-600' : 'text-yellow-600'
                                        }`}>
                                        {hoursLeft <= 0 ? 'TERLAMBAT!' : `${hoursLeft} jam lagi`}
                                    </div>
                                    <a
                                        href={route('notulensi.index')}
                                        className="inline-block mt-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-all"
                                    >
                                        Upload Sekarang
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default DeadlineWarning;
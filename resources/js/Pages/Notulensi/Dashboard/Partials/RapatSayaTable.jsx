import React from 'react';
import { Link } from '@inertiajs/react';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUpload, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Tambahkan selectedId dan onSelect di sini
const RapatSayaTable = ({ rapatList, selectedId, onSelect }) => {
    const getStatusInfo = (rapat) => {
        const documents = [
            { key: 'path_notulensi', label: 'Notulensi' },
            { key: 'path_daftar_hadir', label: 'Daftar Hadir' },
            { key: 'path_laporan', label: 'Laporan' },
            { key: 'path_foto', label: 'Foto' }
        ];

        const uploadedCount = documents.filter(doc => rapat[doc.key]).length;
        const totalCount = documents.length;
        const progress = (uploadedCount / totalCount) * 100;

        let statusColor = 'bg-yellow-100 text-yellow-800';
        let statusIcon = <FaCheckCircle />;
        let statusText = 'Lengkap';

        if (progress === 0) {
            statusColor = 'bg-red-100 text-red-800';
            statusIcon = <FaExclamationTriangle />;
            statusText = 'Belum Upload';
        } else if (progress < 100) {
            statusColor = 'bg-yellow-100 text-yellow-800';
            statusIcon = <FaClock />;
            statusText = 'Proses';
        }

        return { progress, uploadedCount, totalCount, statusColor, statusIcon, statusText };
    };

    const getDeadlineInfo = (rapat) => {
        const now = new Date();
        const endDate = new Date(rapat.end_at || rapat.start_at);
        const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));

        let deadlineColor = 'text-green-600';
        let deadlineText = 'Aman';

        if (daysLeft <= 0) {
            deadlineColor = 'text-red-600';
            deadlineText = 'Terlambat!';
        } else if (daysLeft <= 3) {
            deadlineColor = 'text-yellow-600';
            deadlineText = `${daysLeft} hari lagi`;
        }

        return { deadlineColor, deadlineText };
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-5">
                <div className="flex items-center gap-4 text-white">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center shadow-inner">
                        <FaCalendarAlt className="text-lg" />
                    </div>
                    <div>
                        <h2 className="text-md font-bold leading-tight">Daftar Penugasan</h2>
                        <p className="text-yellow-50 text-[10px] opacity-90">Kelola dokumen notulensi Anda</p>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase">Rapat</th>
                            <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase">Progress</th>
                            <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase">Deadline</th>
                            <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-500 uppercase">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {rapatList.map(rapat => {
                            const status = getStatusInfo(rapat);
                            const deadline = getDeadlineInfo(rapat);
                            const isSelected = selectedId === rapat.id;

                            return (
                                <tr
                                    key={rapat.id}
                                    className={`transition-colors cursor-pointer ${isSelected ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}
                                    onClick={() => onSelect(rapat)}
                                >
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-bold text-gray-900 leading-tight mb-1">{rapat.title}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                            <FaMapMarkerAlt className="text-yellow-500" />
                                            {rapat.location}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="w-24">
                                            <div className="flex justify-between text-[9px] mb-1 font-bold text-gray-600">
                                                <span>{status.progress}%</span>
                                                <span>{status.uploadedCount}/{status.totalCount}</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                                <div
                                                    className={`h-full transition-all duration-500 ${status.progress === 100 ? 'bg-green-500' : 'bg-yellow-500'}`}
                                                    style={{ width: `${status.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border ${deadline.deadlineColor.replace('text', 'border')} ${deadline.deadlineColor}`}>
                                            {deadline.deadlineText}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Link
                                            href={route('notulensi.index')}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-[10px] font-bold transition-all shadow-sm"
                                        >
                                            <FaUpload /> Kelola
                                        </Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RapatSayaTable;
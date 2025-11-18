import React from 'react';
import { Link } from '@inertiajs/react';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUpload, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const RapatSayaTable = ({ rapatList }) => {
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

        let status = 'completed';
        let statusColor = 'bg-yellow-100 text-yellow-800';
        let statusIcon = <FaCheckCircle />;
        let statusText = 'Lengkap';

        if (progress === 0) {
            status = 'not_started';
            statusColor = 'bg-red-100 text-red-800';
            statusIcon = <FaExclamationTriangle />;
            statusText = 'Belum Upload';
        } else if (progress < 100) {
            status = 'in_progress';
            statusColor = 'bg-yellow-100 text-yellow-800';
            statusIcon = <FaClock />;
            statusText = 'Dalam Proses';
        }

        return {
            progress,
            uploadedCount,
            totalCount,
            status,
            statusColor,
            statusIcon,
            statusText
        };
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
        } else if (daysLeft <= 7) {
            deadlineColor = 'text-yellow-500';
            deadlineText = `${daysLeft} hari lagi`;
        }

        return {
            daysLeft,
            deadlineColor,
            deadlineText
        };
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-6 border-b border-yellow-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <FaCalendarAlt className="text-white text-lg" />
                    </div>
                    Rapat Yang Ditugaskan Ke Saya
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                    {rapatList.length} rapat memerlukan perhatian Anda
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Rapat</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Jadwal</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Progress Upload</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Deadline</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {rapatList.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center">
                                    <FaCheckCircle className="mx-auto text-4xl text-green-400 mb-3" />
                                    <p className="text-gray-600 font-medium">Tidak ada rapat yang ditugaskan</p>
                                    <p className="text-sm text-gray-500 mt-1">Semua tugas telah diselesaikan dengan baik!</p>
                                </td>
                            </tr>
                        ) : (
                            rapatList.map(rapat => {
                                const statusInfo = getStatusInfo(rapat);
                                const deadlineInfo = getDeadlineInfo(rapat);

                                return (
                                    <tr key={rapat.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-gray-900 mb-2">{rapat.title}</p>
                                            <div className="flex items-center gap-3 text-xs text-gray-500">
                                                <span className="flex items-center gap-1">
                                                    <FaMapMarkerAlt className="text-yellow-500" />
                                                    {rapat.location}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm">
                                                <p className="font-medium text-gray-900">
                                                    {format(new Date(rapat.start_at), 'EEEE, d MMMM yyyy', { locale: id })}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {format(new Date(rapat.start_at), 'HH:mm')} WITA
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-gray-600">Kelengkapan dokumen:</span>
                                                    <span className="font-semibold">
                                                        {statusInfo.uploadedCount}/{statusInfo.totalCount}
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full ${statusInfo.progress === 100 ? 'bg-yellow-500' :
                                                                statusInfo.progress > 0 ? 'bg-yellow-400' : 'bg-red-500'
                                                            }`}
                                                        style={{ width: `${statusInfo.progress}%` }}
                                                    ></div>
                                                </div>
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${statusInfo.statusColor}`}>
                                                    {statusInfo.statusIcon}
                                                    {statusInfo.statusText}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`text-sm font-semibold ${deadlineInfo.deadlineColor}`}>
                                                {deadlineInfo.deadlineText}
                                            </div>
                                            {deadlineInfo.daysLeft <= 3 && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Segera upload dokumen
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Link
                                                href={route('notulensi.index')}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-all hover:shadow-lg hover:-translate-y-0.5"
                                            >
                                                <FaUpload />
                                                {statusInfo.uploadedCount > 0 ? 'Kelola' : 'Upload'}
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RapatSayaTable;
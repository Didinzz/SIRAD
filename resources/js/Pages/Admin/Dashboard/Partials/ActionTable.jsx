import React from 'react';
import { Link } from '@inertiajs/react';
import { FaExclamationCircle, FaExclamationTriangle, FaMapMarkerAlt, FaCheckCircle, FaCalendarCheck, FaPaperPlane, FaEnvelope } from 'react-icons/fa';

const ActionTable = ({ items }) => {

    const getActionButton = (action) => {
        if (action.action_type === 'lengkapi_rapat') {
            return (
                <Link
                    href={route('rapat.index')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                    <FaCalendarCheck />
                    Lengkapi
                </Link>
            );
        } else {
            return (
                <Link
                    href={route('notifications.index')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                    <FaPaperPlane />
                    Kirim
                </Link>
            );
        }
    };

    const getStatusBadge = (action) => {
        if (action.status === 'draft') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                    <FaExclamationTriangle />
                    Draft
                </span>
            );
        } else {
            return (
                <span className="inline-flex items-center text-justify gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-yellow-100 text-orange-800">
                    <FaEnvelope />
                    Perlu Notifikasi
                </span>
            );
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-5 border-b border-red-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                        <FaExclamationCircle className="text-white" />
                    </div>
                    Perlu Tindakan Segera
                </h2>
                <p className="text-sm text-gray-600 mt-1">Rapat mendekati jadwal yang perlu diselesaikan</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Rapat</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Waktu</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Tindakan</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="p-8 text-center">
                                    <FaCheckCircle className="mx-auto text-4xl text-green-400 mb-3" />
                                    <p className="text-gray-600 font-medium">Semua rapat sudah diatur dengan baik!</p>
                                    <p className="text-sm text-gray-500 mt-1">Tidak ada tindakan mendesak yang diperlukan</p>
                                </td>
                            </tr>
                        ) : (
                            items.map(action => (
                                <tr key={action.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-gray-900 mb-1">{action.title}</p>
                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <FaMapMarkerAlt className="text-yellow-500" />
                                                {action.location}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(action)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">
                                            <p className="font-medium text-gray-900">{action.tanggal}</p>
                                            <p className="text-xs text-gray-500">{action.days_left}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getActionButton(action)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ActionTable;
import React from 'react';
import {
    FaClock, FaMapMarkerAlt, FaCheckCircle, FaFileUpload,
    FaHistory, FaFileAlt, FaUsers, FaFilePdf
} from 'react-icons/fa';
import { GiNotebook } from 'react-icons/gi';

// Helper untuk memformat tanggal
const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
};

export default function NotulensiCard({ meeting, onUploadClick }) {

    // Tentukan status badge
    let statusBadgeClass, statusBadgeIcon, statusBadgeText;
    switch (meeting.upload_status) {
        case 'uploaded':
            statusBadgeClass = 'bg-green-100 text-green-800 border border-green-300';
            statusBadgeIcon = <FaCheckCircle />;
            statusBadgeText = 'Lengkap';
            break;
        case 'pending': // 'pending' = Sebagian
            statusBadgeClass = 'bg-yellow-100 text-yellow-800 border border-yellow-300';
            statusBadgeIcon = <FaFileAlt />;
            statusBadgeText = 'Sebagian';
            break;
        case 'draft': // 'draft' = Belum upload
        default:
            statusBadgeClass = 'bg-red-100 text-red-800 border border-red-300';
            statusBadgeIcon = <FaClock />;
            statusBadgeText = 'Belum Upload';
            break;
    }

    // Kalkulasi progres
    const progressPercentage = Math.round((meeting.documents_uploaded / meeting.total_documents) * 100);

    const sudahLengkap = meeting.status === 'selesai';



    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 hover:border-yellow-400 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 p-4 border-b border-yellow-500">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center flex-shrink-0">
                            <GiNotebook className="text-gray-900 text-xl" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-gray-900 font-bold text-base truncate" title={meeting.title}>
                                {meeting.title}
                            </h3>
                            <p className="text-gray-900 text-opacity-85 text-xs truncate">
                                {meeting.date}
                            </p>
                        </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${statusBadgeClass}`}>
                        {statusBadgeIcon}
                        {statusBadgeText}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="p-4 flex-1 flex flex-col">
                {/* Info Rapat */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FaClock className="text-yellow-500 flex-shrink-0" />
                        <span>{meeting.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FaMapMarkerAlt className="text-yellow-500 flex-shrink-0" />
                        <span className="truncate">{meeting.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FaCheckCircle className="text-yellow-500 flex-shrink-0" />
                        <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium border border-green-200">
                            Rapat {meeting.status}
                        </span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                            <FaFileAlt className="text-yellow-500" />
                            Progress Dokumen Wajib
                        </span>
                        <span className="text-xs font-bold text-yellow-600">
                            {meeting.documents_uploaded}/{meeting.total_documents} ({progressPercentage}%)
                        </span>
                    </div>
                    <div className="w-full h-2 bg-yellow-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.total_documents}</p>
                        <p className="text-xs text-orange-600 font-medium">Total Wajib</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.documents_uploaded}</p>
                        <p className="text-xs text-orange-600 font-medium">Terupload</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.total_documents - meeting.documents_uploaded}</p>
                        <p className="text-xs text-orange-600 font-medium">Dokumen Kosong</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.participants}</p>
                        <p className="text-xs text-orange-600 font-medium">Peserta</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-auto space-y-3">
                    <button
                        onClick={onUploadClick}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all duration-200"
                    >
                        {sudahLengkap ?
                            <>
                                <FaHistory className="text-base" />
                                <span>Lihat Dokumen</span>
                            </>
                            :
                            <>
                                <GiNotebook className="text-base" />
                                <span>Upload Dokumen</span>
                                <span className="bg-white bg-opacity-25 text-white px-1.5 py-0.5 rounded text-xs">
                                    {meeting.total_documents - meeting.documents_uploaded}
                                </span>
                            </>
                        }

                    </button>

                </div>
            </div>
        </div>
    );
}
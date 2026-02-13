import React from 'react';
import {
    FaClock, FaMapMarkerAlt, FaHistory,
    FaFileAlt, FaUsers, FaArrowRight, FaExclamationCircle,
    FaFileUpload,
    FaCheckCircle
} from 'react-icons/fa';
import { GiNotebook } from 'react-icons/gi';

export default function NotulensiCard({ meeting, onUploadClick }) {
    const progressPercentage = Math.round((meeting.documents_uploaded / meeting.total_documents) * 100);
    const isLengkap = progressPercentage === 100;

    // Status config yang lebih bersih dan tidak bentrok
    let statusConfig = {
        bg: 'bg-white/20 text-white border-white/40',
        icon: <FaExclamationCircle className="text-[10px]" />,
        text: 'Belum Lengkap'
    };

    if (isLengkap) {
        statusConfig = {
            bg: 'bg-white/30 text-white border-white/50',
            icon: <FaCheckCircle className="text-[10px]" />,
            text: 'Dokumen Lengkap'
        };
    }

    return (
        <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 overflow-hidden flex flex-col">

            {/* Header: Konsisten menggunakan Amber/Gold */}
            <div className="relative p-5 bg-gradient-to-r from-yellow-400 to-yellow-600">
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

                <div className="relative flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30 shadow-inner">
                            <GiNotebook className="text-white text-xl" />
                        </div>
                        {/* Status Badge: Lebih ramping agar tidak terpotong */}
                        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider backdrop-blur-md border ${statusConfig.bg}`}>
                            {statusConfig.icon}
                            <span className="whitespace-nowrap">{statusConfig.text}</span>
                        </span>
                    </div>

                    <div className="min-w-0">
                        <h3 className="text-white font-bold text-base leading-tight truncate" title={meeting.title}>
                            {meeting.title}
                        </h3>
                        <p className="text-white/80 text-[11px] mt-1 flex items-center gap-1">
                            <FaClock className="opacity-70" /> {meeting.date}
                        </p>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col">
                {/* Meta Info: Lebih subtle */}
                <div className="grid grid-cols-2 gap-2 mb-5">
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-gray-50 text-gray-500">
                        <FaClock className="text-yellow-500 text-[10px]" />
                        <span className="text-[10px] font-medium truncate">{meeting.time}</span>
                    </div>
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-gray-50 text-gray-500">
                        <FaMapMarkerAlt className="text-yellow-500 text-[10px]" />
                        <span className="text-[10px] font-medium truncate">{meeting.location}</span>
                    </div>
                </div>

                {/* Progress Section */}
                <div className="mb-5">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Progress</span>
                        <span className="text-[11px] font-black text-yellow-600">{progressPercentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-yellow-500 rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${progressPercentage}%` }}
                        />
                    </div>
                    <p className="text-[9px] text-gray-400 mt-1.5 font-medium">
                        {meeting.documents_uploaded} dari {meeting.total_documents} dokumen wajib terupload
                    </p>
                </div>

                {/* Action Button: Menyesuaikan status */}
                <button
                    onClick={onUploadClick}
                    className={`group/btn mt-auto w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-300 ${isLengkap
                            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            : 'bg-yellow-500 text-white shadow-md shadow-yellow-200 hover:bg-yellow-600 hover:shadow-yellow-300'
                        }`}
                >
                    {isLengkap ? (
                        <>
                            <FaHistory className="text-sm opacity-70 group-hover/btn:rotate-[-45deg] transition-transform" />
                            <span>Lihat Dokumen</span>
                        </>
                    ) : (
                        <>
                            <FaFileUpload className="text-sm group-hover/btn:-translate-y-0.5 transition-transform" />
                            <span>Lengkapi Dokumen</span>
                            <FaArrowRight className="text-[10px] opacity-0 group-hover/btn:opacity-100 group-hover/btn:translate-x-1 transition-all" />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
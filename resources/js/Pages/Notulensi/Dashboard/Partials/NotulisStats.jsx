import React from 'react';
import { FaCalendarCheck, FaClock, FaUpload, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';

const NotulisStats = ({ stats }) => {
    const statCards = [
        {
            title: 'Total Rapat',
            value: stats.total_rapat,
            subtitle: 'Ditugaskan ke Anda',
            icon: <FaCalendarCheck className="text-xl" />,
            color: 'primary'
        },
        {
            title: 'Perlu Upload',
            value: stats.belum_upload,
            subtitle: 'Dokumen belum lengkap',
            icon: <FaUpload className="text-xl" />,
            color: 'warning'
        },
        {
            title: 'Deadline Dekat',
            value: stats.deadline_dekat,
            subtitle: '7 hari ke depan',
            icon: <FaClock className="text-xl" />,
            color: 'alert'
        },
        {
            title: 'Selesai',
            value: stats.selesai,
            subtitle: 'Dokumen lengkap',
            icon: <FaCheckCircle className="text-xl" />,
            color: 'success'
        }
    ];

    const colors = {
        primary: 'from-yellow-400 to-yellow-600',
        warning: 'from-yellow-400 to-yellow-600',
        alert: 'from-yellow-500 to-yellow-700',
        success: 'from-yellow-400 to-yellow-600'
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {statCards.map((stat, index) => (
                <div key={index} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 transition-all hover:shadow-lg hover:-translate-y-1">
                    <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[stat.color]} flex items-center justify-center text-white shadow-lg`}>
                            {stat.icon}
                        </div>
                        {stat.color === 'warning' && stat.value > 0 && (
                            <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700">
                                <FaExclamationTriangle className="text-xs" />
                                <span>Perhatian</span>
                            </div>
                        )}
                    </div>
                    <p className="text-3xl font-bold text-gray-900 leading-none mb-2">{stat.value}</p>
                    <p className="text-sm font-semibold text-gray-700">{stat.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                </div>
            ))}
        </div>
    );
};

export default NotulisStats;
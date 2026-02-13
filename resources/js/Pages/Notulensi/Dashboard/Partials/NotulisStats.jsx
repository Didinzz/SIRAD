import React from 'react';
import { FaCalendarCheck, FaClock, FaUpload, FaCheckCircle } from 'react-icons/fa';
import CountUp from '@/Components/CountUp';

const StatCard = ({ title, value, icon, color, subtitle }) => {
    const colors = {
        primary: 'bg-blue-50 text-blue-600 border-blue-100 icon-bg-blue-100 blob-blue-200',
        warning: 'bg-yellow-50 text-yellow-600 border-yellow-100 icon-bg-yellow-100 blob-yellow-200',
        alert: 'bg-orange-50 text-orange-600 border-orange-100 icon-bg-orange-100 blob-orange-200',
        success: 'bg-green-50 text-green-600 border-green-100 icon-bg-green-100 blob-green-200',
    };

    const theme = colors[color] || colors.primary;
    const [bg, text, border, iconBg, blob] = theme.split(' ');

    return (
        <div className={`relative group bg-white rounded-2xl p-5 border ${border} shadow-sm transition-all hover:-translate-y-1 hover:shadow-md overflow-hidden`}>
            {/* Dekorasi Background */}
            <div className={`absolute -right-6 -top-6 w-20 h-20 rounded-full ${blob.replace('blob-', 'bg-')} opacity-10 blur-2xl transition-transform group-hover:scale-150`}></div>

            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">{title}</p>
                    <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-none mb-2">
                        <CountUp from={0} to={value} separator="." duration={1.5} />
                    </h3>
                    <p className="text-[10px] text-gray-500 font-medium truncate">{subtitle}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg.replace('icon-bg-', 'bg-')} ${text} shadow-sm group-hover:scale-110 transition-transform`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

const NotulisStats = ({ stats }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
                title="Total Rapat"
                value={stats.total_rapat}
                icon={<FaCalendarCheck />}
                color="primary"
                subtitle="Ditugaskan ke Anda"
            />
            <StatCard
                title="Perlu Upload"
                value={stats.belum_lengkap}
                icon={<FaUpload />}
                color="warning"
                subtitle="Segera lengkapi dokumen"
            />
            <StatCard
                title="Deadline Dekat"
                value={stats.deadline_dekat}
                icon={<FaClock />}
                color="alert"
                subtitle="Kurang dari 7 hari"
            />
            <StatCard
                title="Selesai"
                value={stats.selesai}
                icon={<FaCheckCircle />}
                color="success"
                subtitle="Dokumen terverifikasi"
            />
        </div>
    );
};

export default NotulisStats;
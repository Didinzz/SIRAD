import CountUp from '@/Components/CountUp';
import React from 'react';
import { FaArrowUp, FaArrowDown, FaExclamationTriangle } from 'react-icons/fa';

const StatCard = ({ title, value, icon, subtitle, trendText, trendIcon, color = 'primary', onClick }) => {

    // Konfigurasi Warna yang lebih detail (Bg, Text, Border, Shadow)
    const themes = {
        primary: {
            bg: 'bg-yellow-50',
            text: 'text-yellow-600',
            borderHover: 'hover:border-yellow-400',
            iconBg: 'bg-yellow-100',
            shadow: 'shadow-yellow-500/10',
            blob: 'bg-yellow-200'
        },
        warning: {
            bg: 'bg-red-50',
            text: 'text-red-600',
            borderHover: 'hover:border-red-400',
            iconBg: 'bg-red-100',
            shadow: 'shadow-red-500/10',
            blob: 'bg-red-200'
        },
        alert: {
            bg: 'bg-orange-50',
            text: 'text-orange-600',
            borderHover: 'hover:border-orange-400',
            iconBg: 'bg-orange-100',
            shadow: 'shadow-orange-500/10',
            blob: 'bg-orange-200'
        },
        info: {
            bg: 'bg-blue-50',
            text: 'text-blue-600',
            borderHover: 'hover:border-blue-400',
            iconBg: 'bg-blue-100',
            shadow: 'shadow-blue-500/10',
            blob: 'bg-blue-200'
        },
        success: {
            bg: 'bg-green-50',
            text: 'text-green-600',
            borderHover: 'hover:border-green-400',
            iconBg: 'bg-green-100',
            shadow: 'shadow-green-500/10',
            blob: 'bg-green-200'
        }
    };

    const theme = themes[color] || themes.primary;

    const trendColors = {
        up: 'text-emerald-600 bg-emerald-50 border-emerald-100',
        down: 'text-rose-600 bg-rose-50 border-rose-100',
        warn: 'text-amber-600 bg-amber-50 border-amber-100',
        info: 'text-blue-600 bg-blue-50 border-blue-100'
    };

    return (
        <div
            className={`
                relative group bg-white rounded-2xl p-5
                border border-gray-100
                transition-all duration-300 ease-out
                hover:-translate-y-1 hover:shadow-xl ${theme.borderHover} ${theme.shadow}
                ${onClick ? 'cursor-pointer' : ''}
                overflow-hidden
            `}
            onClick={onClick}
        >
            {/* Dekorasi Background (Blob Abstrak) */}
            <div className={`
                absolute -right-6 -top-10 w-24 h-24 rounded-full 
                ${theme.blob} opacity-20 blur-2xl 
                transition-transform duration-500 group-hover:scale-150
            `}></div>

            <div className="relative z-10 flex justify-between items-start">

                {/* KIRI: Text Content */}
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">{title}</p>
                    <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-none mb-2">
                        <CountUp
                            from={0}
                            to={value}
                            separator=","
                            direction="up"
                            duration={2}
                            className="count-up-text"
                            startCounting
                        />
                    </h3>

                    {/* Trend & Subtitle Bar */}
                    <div className="flex items-center gap-2 flex-wrap">
                        {trendText && (
                            <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${trendColors[trendIcon]}`}>
                                {trendIcon === 'up' && <FaArrowUp className="text-[9px]" />}
                                {trendIcon === 'down' && <FaArrowDown className="text-[9px]" />}
                                {trendIcon === 'warn' && <FaExclamationTriangle className="text-[9px]" />}
                                <span>{trendText}</span>
                            </div>
                        )}
                        {subtitle && <span className="text-[10px] text-gray-400 font-medium truncate">{subtitle}</span>}
                    </div>
                </div>

                {/* KANAN: Icon (Floating) */}
                <div className={`
                    w-12 h-12 rounded-2xl flex items-center justify-center 
                    ${theme.iconBg} ${theme.text} 
                    shadow-sm group-hover:scale-110 transition-transform duration-300
                `}>
                    {/* Clone icon agar bisa tambah class size jika perlu, atau render langsung */}
                    <div className="text-xl">
                        {icon}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatCard;
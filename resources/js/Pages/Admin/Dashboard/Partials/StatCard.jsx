import React from 'react';
import { FaArrowUp, FaArrowDown, FaExclamationTriangle } from 'react-icons/fa';

const StatCard = ({ title, value, icon, subtitle, trendText, trendIcon, color = 'primary', onClick }) => {
    const colors = {
        primary: 'from-yellow-400 to-yellow-600',
        warning: 'from-red-500 to-red-700',
        alert: 'from-orange-400 to-orange-600',
        info: 'from-blue-500 to-blue-700',
        success: 'from-green-500 to-green-700',
        purple: 'from-purple-500 to-purple-700'
    };

    const trendColors = {
        up: 'text-green-600 bg-green-50',
        down: 'text-red-600 bg-red-50',
        warn: 'text-orange-600 bg-orange-50',
        info: 'text-blue-600 bg-blue-50'
    };

    return (
        <div
            className={`bg-white rounded-xl border border-gray-200 shadow-sm p-5 transition-all hover:shadow-lg hover:-translate-y-1 ${onClick ? 'cursor-pointer' : ''}`}
            onClick={onClick}
        >
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white shadow-lg`}>
                    {icon}
                </div>
                {trendText && (
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${trendColors[trendIcon] || 'text-gray-600 bg-gray-50'}`}>
                        {trendIcon === 'up' && <FaArrowUp className="text-xs" />}
                        {trendIcon === 'down' && <FaArrowDown className="text-xs" />}
                        {trendIcon === 'warn' && <FaExclamationTriangle className="text-xs" />}
                        <span>{trendText}</span>
                    </div>
                )}
            </div>
            <p className="text-3xl font-bold text-gray-900 leading-none mb-2">{value}</p>
            <p className="text-sm font-semibold text-gray-700">{title}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
    );
};

export default StatCard;
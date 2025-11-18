import React from 'react';
import { FaBell, FaCalendarCheck, FaFileAlt, FaHistory } from 'react-icons/fa';

const ActivityFeed = ({ activities }) => {
    const getActivityIcon = (type) => {
        switch (type) {
            case 'notification': return <FaBell className="text-blue-500" />;
            case 'meeting': return <FaCalendarCheck className="text-green-500" />;
            case 'document': return <FaFileAlt className="text-yellow-500" />;
            default: return <FaHistory className="text-gray-500" />;
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-5 border-b border-yellow-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <FaHistory className="text-white" />
                    </div>
                    Aktivitas Terbaru
                </h2>
            </div>
            <div className="p-4 space-y-3 max-h-[350px] overflow-y-auto">
                {activities.length === 0 ? (
                    <div className="text-center py-8">
                        <FaHistory className="mx-auto text-4xl text-gray-300 mb-3" />
                        <p className="text-gray-500">Belum ada aktivitas</p>
                    </div>
                ) : (
                    activities.map((activity, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="mt-0.5">
                                {getActivityIcon(activity.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900">
                                    <span className="font-semibold">{activity.user}</span>
                                    {' '}{activity.text}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5">{activity.time}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ActivityFeed;
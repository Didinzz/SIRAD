import React from 'react';
import MeetingCard from './MeetingCard';
import { FaInbox } from 'react-icons/fa';

export default function MeetingGrid({ meetings, loading, onSendClick, sendingId }) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, index) => (
                    <div key={index} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 animate-pulse">
                        <div className="space-y-4">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                            <div className="grid grid-cols-4 gap-2">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-12 bg-gray-200 rounded"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (meetings.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
                <FaInbox className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-lg text-gray-500">Tidak ada rapat yang sesuai dengan filter</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {meetings.map((meeting) => (
                <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    onSendClick={onSendClick}
                    sending={sendingId === meeting.id}
                />
            ))}
        </div>
    );
}
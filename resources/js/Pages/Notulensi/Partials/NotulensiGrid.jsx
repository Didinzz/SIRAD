import React from 'react';
import NotulensiCard from './NotulensiCard'; // (Akan dibuat di bawah)
import { FaInbox } from 'react-icons/fa';

export default function NotulensiGrid({ meetings, loading, onUploadClick }) {
    if (loading) {
        // Skeleton Loader (Grid)
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, index) => (
                    <div key={index} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 mb-5"></div>
                        <div className="h-8 bg-gray-200 rounded w-full mb-4"></div>
                        <div className="h-12 bg-gray-200 rounded w-full"></div>
                    </div>
                ))}
            </div>
        );
    }

    if (meetings.length === 0) {
        // Tampilan Kosong
        return (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
                <FaInbox className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-lg text-gray-500">Tidak ada rapat yang sesuai dengan filter</p>
            </div>
        );
    }

    // Tampilan Grid
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {meetings.map((meeting) => (
                <NotulensiCard
                    key={meeting.id}
                    meeting={meeting}
                    onUploadClick={() => onUploadClick(meeting)} // Kirim 'meeting' ke parent
                />
            ))}
        </div>
    );
}
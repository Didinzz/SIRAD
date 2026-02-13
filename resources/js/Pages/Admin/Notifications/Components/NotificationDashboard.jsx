import React, { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import FilterSection from './FilterSection';
import MeetingGrid from './MeetingGrid';
import Pagination from '@/Components/Pagination';
import { Toaster } from 'react-hot-toast';
import { FaPaperPlane } from 'react-icons/fa6';
import Reveal from '@/Components/Reveal';

export default function NotificationDashboard({ initialMeetings, initialFilters, onSendClick, sendingId }) {


    const [filters, setFilters] = useState({
        search: initialFilters?.search || '',
        status: initialFilters?.status || 'all',
        date: initialFilters?.date || 'all',
        participant: initialFilters?.participant || 'all',
        ...initialFilters
    });


    const [loading, setLoading] = useState(false);

    // Update meetings when props change

    const applyFilters = (newFilters = null) => {
        const updatedFilters = newFilters || filters;
        setLoading(true);

        router.get(route('notifications.index'), updatedFilters, {
            preserveState: true,
            replace: true,
            onFinish: () => setLoading(false)
        });
    };

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        applyFilters(newFilters);
    };

    const resetFilters = () => {
        const resetFilters = {
            search: '',
            status: 'all',
            date: 'all',
            participant: 'all'
        };
        setFilters(resetFilters);
        applyFilters(resetFilters);
    };

    return (
        <div className="space-y-6">
            <Toaster position="top-right" />

            {/* Filter Section */}
            <Reveal mode="fade-down" delay={200}>
                <FilterSection
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onReset={resetFilters}
                    resultCount={initialMeetings?.data.length || 0}
                    totalCount={initialMeetings?.total || 0}
                    loading={loading}
                />
            </Reveal>
            {/* --- WRAPPER CARD BARU (Mirip Notulensi) --- */}
            <Reveal mode="fade-up" delay={400} duration={800}>
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">

                    {/* Header Container */}
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                            <FaPaperPlane className="text-gray-500" />
                            Daftar Rapat & Status Notifikasi
                        </h3>
                        <span className="text-xs text-gray-500 bg-white border px-2 py-1 rounded">
                            Halaman {initialMeetings.current_page} dari {initialMeetings.last_page}
                        </span>
                    </div>

                    {/* Content Grid */}
                    <div className="p-6 min-h-[300px]">
                        <MeetingGrid
                            meetings={initialMeetings?.data || []}
                            loading={loading}
                            onSendClick={onSendClick}
                            sendingId={sendingId}
                        />
                    </div>

                    {/* Footer Pagination */}
                    {initialMeetings.last_page > 1 && (
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                            <Pagination
                                links={initialMeetings.links}
                                meta={initialMeetings.meta}
                                from={initialMeetings.from}
                                to={initialMeetings.to}
                                total={initialMeetings.total}
                            />
                        </div>
                    )}
                </div>
            </Reveal>
        </div >
    );
}
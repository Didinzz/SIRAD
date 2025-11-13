import React, { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import FilterSection from './FilterSection';
import MeetingGrid from './MeetingGrid';
import Pagination from '@/Components/Pagination';
import { Toaster } from 'react-hot-toast';

export default function NotificationDashboard({ initialMeetings, initialFilters }) {
    const { props } = usePage();
    const [meetings, setMeetings] = useState(initialMeetings?.data || []);
    const [filters, setFilters] = useState({
        search: initialFilters?.search || '',
        status: initialFilters?.status || 'all',
        date: initialFilters?.date || 'all',
        participant: initialFilters?.participant || 'all',
        ...initialFilters
    });


    const [loading, setLoading] = useState(false);

    // Update meetings when props change
    useEffect(() => {
        if (props.meetings) {
            setMeetings(props.meetings.data || []);
        }
    }, [props.meetings]);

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
            <FilterSection
                filters={filters}
                onFilterChange={handleFilterChange}
                onReset={resetFilters}
                resultCount={meetings.length}
                totalCount={initialMeetings?.total || 0}
                loading={loading}
            />

            {/* Meeting Grid */}
            <MeetingGrid
                meetings={meetings}
                loading={loading}
            />

            {/* Pagination */}
            {initialMeetings && (
                <div className="bg-white rounded-lg shadow-sm border px-5 py-2 border-gray-200">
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
    );
}
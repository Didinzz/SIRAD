import React, { useState, useCallback, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { Toaster, toast } from 'react-hot-toast';

// Komponen Partials
import FilterSectionNotulensi from './Partials/FilterSectionNotulensi';
import NotulensiGrid from './Partials/NotulensiGrid';
import ModalUploadNotulensi from './Partials/ModalUploadNotulensi';
import { FaListAlt } from 'react-icons/fa';
import Reveal from '@/Components/Reveal';

export default function Index({ auth, meetings, filters }) {
    const [filterState, setFilterState] = useState({
        search: filters.search || '',
        status: filters.status || 'all',
        date: filters.date || 'all',
    });

    const [loading, setLoading] = useState(false);
    const [modalState, setModalState] = useState({
        show: false,
        meetingId: null
    });

    // Apply filters dengan router
    const applyFilters = useCallback((newFilters) => {
        setLoading(true);
        router.get(route('notulensi.index'), newFilters, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setLoading(false),
        });
    }, []);

    // Handle filter change (untuk select dropdown)
    const handleFilterChange = useCallback((key, value) => {
        const newFilters = { ...filterState, [key]: value };
        setFilterState(newFilters);

        // Langsung apply untuk non-search filters
        if (key !== 'search') {
            applyFilters(newFilters);
        }
    }, [filterState, applyFilters]);

    // Handle search (dengan debounce dari component)
    const handleSearch = useCallback((searchValue) => {
        const newFilters = { ...filterState, search: searchValue };
        setFilterState(newFilters);
        applyFilters(newFilters);
    }, [filterState, applyFilters]);

    // Reset semua filter
    const resetFilters = useCallback(() => {
        const defaultFilters = {
            search: '',
            status: 'all',
            date: 'all'
        };
        setFilterState(defaultFilters);
        applyFilters(defaultFilters);
    }, [applyFilters]);

    const activeMeeting = useMemo(() => {
        if (!modalState.meetingId) return null;

        return meetings.data.find(m => m.id === modalState.meetingId);
    }, [modalState.meetingId, meetings.data]);

    // Handle modal upload
    const handleUploadClick = useCallback((meeting) => {
        if (meeting && meeting.id) {
            // Set ID baru dan show true secara bersamaan
            setModalState({ show: true, meetingId: meeting.id });
        } else {
            toast.error('Data rapat tidak valid');
        }
    }, []);

    const handleCloseModal = useCallback(() => {
        setModalState(prevState => ({
            ...prevState,
            show: false
        }));
    }, []);
    const breadcrumbs = [
        { label: 'Kelola Notulensi Rapat', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
            header={<h1 className="text-xl font-bold text-gray-900">Upload Dokumen Notulensi</h1>}
        >
            <Head title="Notulensi Rapat" />
            <Toaster position="top-right" />

            <main className="p-4 md:p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    <Reveal mode='fade-down' duration={600}>
                        <FilterSectionNotulensi
                            filters={filterState}
                            onFilterChange={handleFilterChange}
                            onSearch={handleSearch}
                            onReset={resetFilters}
                            resultCount={meetings.data.length}
                            totalCount={meetings.total}
                            loading={loading}
                        />
                    </Reveal>
                    <Reveal mode="fade-up" delay={200} duration={800}>
                        <div className='bg-white p-4 md:p-6 rounded-xl shadow-sm overflow-hidden border border-gray-200 flex flex-col'>

                            <div className='px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center mb-4 rounded-xl'>
                                <h3 className='font-semibold text-gray-800 flex items-center gap-2'>
                                    <FaListAlt className='text-gray-500' />
                                    Daftar Rapat & Notulensi
                                </h3>
                                <span className='text-xs text-gray-500 bg-white border px-2 py-1 rounded'>
                                    Halaman {meetings.current_page} dari {meetings.last_page}
                                </span>

                            </div>
                            <NotulensiGrid
                                meetings={meetings.data}
                                loading={loading}
                                onUploadClick={handleUploadClick}
                            />
                            {/* Pagination */}
                            {meetings.links.last_page > 1 && !loading && (
                                <div className="bg-white rounded-lg shadow-sm border px-5 py-2 border-gray-200">
                                    <Pagination
                                        links={meetings.links}
                                        meta={meetings.meta}
                                    />
                                </div>
                            )}

                        </div>
                    </Reveal>
                </div>
            </main>

            {/* Modal Upload */}
            {activeMeeting && (
                <ModalUploadNotulensi
                    key={`modal-${activeMeeting.id}`}
                    show={modalState.show}
                    onClose={handleCloseModal}
                    meeting={activeMeeting}
                    user={auth.user}
                />
            )}
        </DashboardLayout>
    );
}
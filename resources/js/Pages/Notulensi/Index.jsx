import React, { useState, useCallback } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { Toaster, toast } from 'react-hot-toast';

// Komponen Partials
import FilterSectionNotulensi from './Partials/FilterSectionNotulensi';
import NotulensiGrid from './Partials/NotulensiGrid';
import ModalUploadNotulensi from './Partials/ModalUploadNotulensi';

export default function Index({ auth, meetings, filters }) {
    const [filterState, setFilterState] = useState({
        search: filters.search || '',
        status: filters.status || 'all',
        date: filters.date || 'all',
    });

    const [loading, setLoading] = useState(false);
    const [modalState, setModalState] = useState({
        show: false,
        meeting: null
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

    // Handle modal upload
    const handleUploadClick = useCallback((meeting) => {
        if (meeting && meeting.id) {
            setModalState({ show: true, meeting: meeting });
        } else {
            console.error('Invalid meeting data:', meeting);
            toast.error('Data rapat tidak valid');
        }
    }, []);

    const handleCloseModal = useCallback(() => {
        setModalState({ show: false, meeting: null });
    }, []);

    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="text-xl font-bold text-gray-900">Upload Dokumen Notulensi</h1>}
        >
            <Head title="Notulensi Rapat" />
            <Toaster position="top-right" />

            <main className="p-4 md:p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    <FilterSectionNotulensi
                        filters={filterState}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={resetFilters}
                        resultCount={meetings.data.length}
                        totalCount={meetings.total}
                        loading={loading}
                    />

                    <NotulensiGrid
                        meetings={meetings.data}
                        loading={loading}
                        onUploadClick={handleUploadClick}
                    />

                    <div className="bg-white rounded-lg shadow-sm border px-5 py-2 border-gray-200">
                        <Pagination
                            links={meetings.links}
                            meta={meetings.meta}
                        />
                    </div>
                </div>
            </main>

            {/* Modal Upload */}
            {modalState.show && (
                <ModalUploadNotulensi
                    key={`modal-${modalState.meeting?.id || 'new'}`}
                    show={modalState.show}
                    onClose={handleCloseModal}
                    meeting={modalState.meeting}
                    user={auth.user}
                />
            )}
        </DashboardLayout>
    );
}
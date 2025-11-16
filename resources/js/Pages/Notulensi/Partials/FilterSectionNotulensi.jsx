import React, { useState, useEffect } from 'react';
import { FaFilter, FaRedo, FaSearch, FaCheckCircle, FaCalendarAlt, FaInfoCircle } from 'react-icons/fa';
import TextInput from '@/Components/TextInput';
import SelectInput from '@/Components/SelectInput';

// Hook useDebounce
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

export default function FilterSectionNotulensi({
    filters,
    onFilterChange,
    onSearch,
    onReset,
    resultCount,
    totalCount,
    loading
}) {
    const [localSearch, setLocalSearch] = useState(filters.search || '');
    const debouncedSearch = useDebounce(localSearch, 500);

    // Handle search dengan debounce
    useEffect(() => {
        if (debouncedSearch !== undefined && debouncedSearch !== filters.search) {
            onSearch(debouncedSearch);
        }
    }, [debouncedSearch, filters.search, onSearch]);

    // Sinkronisasi ketika reset
    useEffect(() => {
        setLocalSearch(filters.search || '');
    }, [filters.search]);

    const handleSearchChange = (e) => {
        setLocalSearch(e.target.value);
    };

    const handleClearSearch = () => {
        setLocalSearch('');
        onFilterChange('search', '');
        onSearch('');
    };

    const handleReset = () => {
        setLocalSearch('');
        onReset();
    };

    // Hitung filter aktif
    const activeFiltersCount = [
        filters.search,
        filters.status !== 'all',
        filters.date !== 'all'
    ].filter(Boolean).length;

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-3 mb-4 sm:mb-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center relative">
                        <FaFilter className="text-white text-sm" />
                        {activeFiltersCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                {activeFiltersCount}
                            </span>
                        )}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Filter & Pencarian</h3>
                        {activeFiltersCount > 0 && (
                            <p className="text-xs text-gray-500">{activeFiltersCount} filter aktif</p>
                        )}
                    </div>
                </div>
                <button
                    onClick={handleReset}
                    disabled={loading || activeFiltersCount === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg font-semibold text-sm hover:bg-red-100 hover:border-red-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <FaRedo className="text-sm" />
                    Reset Filter
                </button>
            </div>

            {/* Filter Controls - 3 Column Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* Search Input */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaSearch className="text-yellow-500 text-sm" />
                        Cari Rapat
                    </label>
                    <div className="relative">
                        <TextInput
                            type="text"
                            value={localSearch}
                            onChange={handleSearchChange}
                            placeholder="Judul atau lokasi rapat..."
                            disabled={loading}
                            className="w-full"
                        />
                        {localSearch && (
                            <button
                                onClick={handleClearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                type='button'
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {/* Status Upload Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaCheckCircle className="text-yellow-500 text-sm" />
                        Status Upload Dokumen
                    </label>
                    <SelectInput
                        value={filters.status || 'all'}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        disabled={loading}
                        className="w-full"
                    >
                        <option value="all">Semua Status</option>
                        <option value="uploaded">Sudah Lengkap (4/4)</option>
                        <option value="pending">Sebagian Terupload</option>
                        <option value="draft">Belum Upload</option>
                    </SelectInput>
                </div>

                {/* Date Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaCalendarAlt className="text-yellow-500 text-sm" />
                        Periode Rapat Selesai
                    </label>
                    <SelectInput
                        value={filters.date || 'all'}
                        onChange={(e) => onFilterChange('date', e.target.value)}
                        disabled={loading}
                        className="w-full"
                    >
                        <option value="all">Semua Periode</option>
                        <option value="today">Hari Ini</option>
                        <option value="week">Minggu Ini</option>
                        <option value="month">Bulan Ini</option>
                    </SelectInput>
                </div>
            </div>

            {/* Filter Summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2 text-sm text-gray-700">
                    <FaInfoCircle className="text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div>
                        <p>
                            Menampilkan <strong className="text-yellow-700">{resultCount}</strong> dari{' '}
                            <strong className="text-yellow-700">{totalCount}</strong> rapat terjadwal
                        </p>
                        {localSearch && (
                            <p className="text-xs text-gray-600 mt-1">
                                Pencarian: "<strong>{localSearch}</strong>"
                            </p>
                        )}
                    </div>
                </div>

                {/* Active Filters Pills */}
                {activeFiltersCount > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {localSearch && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaSearch className="text-yellow-600" />
                                <span className="font-medium">"{localSearch}"</span>
                            </span>
                        )}
                        {filters.status !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaCheckCircle className="text-yellow-600" />
                                <span className="font-medium">
                                    {filters.status === 'uploaded' && 'Lengkap'}
                                    {filters.status === 'pending' && 'Sebagian'}
                                    {filters.status === 'draft' && 'Belum Upload'}
                                </span>
                            </span>
                        )}
                        {filters.date !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaCalendarAlt className="text-yellow-600" />
                                <span className="font-medium">
                                    {filters.date === 'today' && 'Hari Ini'}
                                    {filters.date === 'week' && 'Minggu Ini'}
                                    {filters.date === 'month' && 'Bulan Ini'}
                                </span>
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
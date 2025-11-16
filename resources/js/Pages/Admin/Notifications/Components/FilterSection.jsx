import React, { useEffect, useRef, useState } from 'react';
import { FaFilter, FaRedo, FaSearch, FaCheckCircle, FaCalendarAlt, FaUsers, FaInfoCircle } from 'react-icons/fa';

export default function FilterSection({ filters, onFilterChange, onReset, resultCount, totalCount, loading }) {

    const [localSearch, setLocalSearch] = useState(filters.search || '');
    const debounceTimer = useRef(null);

    useEffect(() => {
        clearTimeout(debounceTimer.current);

        debounceTimer.current = setTimeout(() => {
            if (localSearch !== filters.search) {
                onFilterChange('search', localSearch);
            }
        }, 800);

        return () => {
            clearTimeout(debounceTimer.current);
        };
    }, [localSearch, filters.search, onFilterChange]);

    useEffect(() => {
        setLocalSearch(filters.search || '');
    }, [filters.search]);

    const safeFilters = {
        search: localSearch,
        status: filters.status || 'all',
        date: filters.date || 'all',
        participant: filters.participant || 'all'
    };

    // Hitung filter aktif
    const activeFiltersCount = [
        safeFilters.search,
        safeFilters.status !== 'all',
        safeFilters.date !== 'all',
        safeFilters.participant !== 'all'
    ].filter(Boolean).length;

    const handleClearSearch = () => {
        setLocalSearch('');
        onFilterChange('search', '');
    };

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
                    onClick={onReset}
                    disabled={loading || activeFiltersCount === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg font-semibold text-sm hover:bg-red-100 hover:border-red-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <FaRedo className="text-sm" />
                    Reset Filter
                </button>
            </div>

            {/* Filter Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Search Input */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaSearch className="text-yellow-500 text-sm" />
                        Cari Rapat
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            value={safeFilters.search}
                            onChange={(e) => setLocalSearch(e.target.value)}
                            placeholder="Judul rapat..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors duration-200"
                            disabled={loading}
                        />
                        {safeFilters.search && (
                            <button
                                onClick={handleClearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                type="button"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {/* Status Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaCheckCircle className="text-yellow-500 text-sm" />
                        Status Pengiriman
                    </label>
                    <select
                        value={safeFilters.status}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors duration-200"
                        disabled={loading}
                    >
                        <option value="all">Semua Status</option>
                        <option value="sent">✓ Sudah Terkirim</option>
                        <option value="unsent">✗ Belum Terkirim</option>
                    </select>
                </div>

                {/* Date Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaCalendarAlt className="text-yellow-500 text-sm" />
                        Tanggal Rapat
                    </label>
                    <select
                        value={safeFilters.date}
                        onChange={(e) => onFilterChange('date', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors duration-200"
                        disabled={loading}
                    >
                        <option value="all">Semua Tanggal</option>
                        <option value="today">📅 Hari Ini</option>
                        <option value="week">📆 Minggu Ini</option>
                        <option value="month">🗓️ Bulan Ini</option>
                    </select>
                </div>

                {/* Participant Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaUsers className="text-yellow-500 text-sm" />
                        Jumlah Peserta
                    </label>
                    <select
                        value={safeFilters.participant}
                        onChange={(e) => onFilterChange('participant', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors duration-200"
                        disabled={loading}
                    >
                        <option value="all">Semua</option>
                        <option value="small">👥 1-10 Peserta</option>
                        <option value="medium">👥👥 11-20 Peserta</option>
                        <option value="large">👥👥👥 21+ Peserta</option>
                    </select>
                </div>
            </div>

            {/* Filter Summary dengan Pills */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2 text-sm text-gray-700">
                    <FaInfoCircle className="text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div>
                        <p>
                            Menampilkan <strong className="text-yellow-700">{resultCount}</strong> dari{' '}
                            <strong className="text-yellow-700">{totalCount}</strong> rapat
                        </p>
                        {safeFilters.search && (
                            <p className="text-xs text-gray-600 mt-1">
                                Pencarian: "<strong>{safeFilters.search}</strong>"
                            </p>
                        )}
                    </div>
                </div>

                {/* Active Filters Pills */}
                {activeFiltersCount > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {safeFilters.search && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaSearch className="text-yellow-600" />
                                <span className="font-medium">"{safeFilters.search}"</span>
                            </span>
                        )}
                        {safeFilters.status !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaCheckCircle className="text-yellow-600" />
                                <span className="font-medium">
                                    {safeFilters.status === 'sent' ? 'Terkirim' : 'Belum Terkirim'}
                                </span>
                            </span>
                        )}
                        {safeFilters.date !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaCalendarAlt className="text-yellow-600" />
                                <span className="font-medium">
                                    {safeFilters.date === 'today' && 'Hari Ini'}
                                    {safeFilters.date === 'week' && 'Minggu Ini'}
                                    {safeFilters.date === 'month' && 'Bulan Ini'}
                                </span>
                            </span>
                        )}
                        {safeFilters.participant !== 'all' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-yellow-300 rounded-full text-xs">
                                <FaUsers className="text-yellow-600" />
                                <span className="font-medium">
                                    {safeFilters.participant === 'small' && '1-10'}
                                    {safeFilters.participant === 'medium' && '11-20'}
                                    {safeFilters.participant === 'large' && '21+'}
                                    {' '}Peserta
                                </span>
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
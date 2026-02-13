import React, { useEffect, useRef, useState } from 'react';
import {
    FaFilter, FaRedo, FaSearch, FaCheckCircle,
    FaCalendarAlt, FaUsers, FaInfoCircle, FaTimesCircle
} from 'react-icons/fa';

export default function FilterSection({ filters, onFilterChange, onReset, resultCount, totalCount, loading }) {

    const [localSearch, setLocalSearch] = useState(filters.search || '');
    const debounceTimer = useRef(null);

    // --- LOGIC DEBOUNCE SEARCH ---
    useEffect(() => {
        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            if (localSearch !== filters.search) {
                onFilterChange('search', localSearch);
            }
        }, 800);

        return () => clearTimeout(debounceTimer.current);
    }, [localSearch, filters.search, onFilterChange]);

    // Sinkronisasi state lokal jika props berubah (misal tombol reset ditekan parent)
    useEffect(() => {
        setLocalSearch(filters.search || '');
    }, [filters.search]);

    const safeFilters = {
        search: localSearch,
        status: filters.status || 'all',
        date: filters.date || 'all',
        participant: filters.participant || 'all'
    };

    // Hitung jumlah filter aktif (selain search)
    const activeFiltersCount = [
        safeFilters.status !== 'all',
        safeFilters.date !== 'all',
        safeFilters.participant !== 'all'
    ].filter(Boolean).length + (safeFilters.search ? 1 : 0);

    const handleClearSearch = () => {
        setLocalSearch('');
        onFilterChange('search', '');
    };

    // --- HELPER COMPONENT: CUSTOM SELECT ---
    // Membungkus select asli dengan container relative agar bisa menaruh icon di dalamnya
    const FilterSelect = ({ icon: Icon, value, onChange, options, disabled }) => (
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Icon className="text-gray-400 z-10" />
            </div>
            <select
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="w-full pl-10 pr-8 py-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed appearance-none"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {/* Custom Arrow (Optional, tailwind forms plugin usually handles this, but enables cleaner look) */}
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
        </div>
    );

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">

            {/* --- HEADER --- */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-3 mb-4 sm:mb-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center relative shadow-sm">
                        <FaFilter className="text-white text-sm" />
                        {activeFiltersCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                                {activeFiltersCount}
                            </span>
                        )}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 leading-tight">Filter Data</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Cari dan saring daftar notifikasi</p>
                    </div>
                </div>

                <button
                    onClick={onReset}
                    disabled={loading || activeFiltersCount === 0}
                    className="group flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg font-medium text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                    <FaRedo className={`text-xs transition-transform group-hover:rotate-180 ${loading ? 'animate-spin' : ''}`} />
                    Reset Filter
                </button>
            </div>

            {/* --- INPUTS GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">

                {/* 1. SEARCH INPUT */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Pencarian</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaSearch className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={safeFilters.search}
                            onChange={(e) => setLocalSearch(e.target.value)}
                            placeholder="Cari judul rapat..."
                            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block transition-colors disabled:bg-gray-100"
                            disabled={loading}
                        />
                        {safeFilters.search && (
                            <button
                                onClick={handleClearSearch}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                            >
                                <FaTimesCircle />
                            </button>
                        )}
                    </div>
                </div>

                {/* 2. STATUS FILTER */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Status</label>
                    <FilterSelect
                        icon={FaCheckCircle}
                        value={safeFilters.status}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: 'all', label: 'Semua Status' },
                            { value: 'sent', label: 'Sudah Terkirim' },
                            { value: 'unsent', label: 'Belum Terkirim' }
                        ]}
                    />
                </div>

                {/* 3. DATE FILTER */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Waktu</label>
                    <FilterSelect
                        icon={FaCalendarAlt}
                        value={safeFilters.date}
                        onChange={(e) => onFilterChange('date', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: 'all', label: 'Semua Waktu' },
                            { value: 'today', label: 'Hari Ini' },
                            { value: 'week', label: 'Minggu Ini' },
                            { value: 'month', label: 'Bulan Ini' }
                        ]}
                    />
                </div>

                {/* 4. PARTICIPANT FILTER */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Peserta</label>
                    <FilterSelect
                        icon={FaUsers}
                        value={safeFilters.participant}
                        onChange={(e) => onFilterChange('participant', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: 'all', label: 'Semua Jumlah' },
                            { value: 'small', label: '1 - 10 Orang' },
                            { value: 'medium', label: '11 - 20 Orang' },
                            { value: 'large', label: 'Lebih dari 20' }
                        ]}
                    />
                </div>
            </div>

            {/* --- FOOTER SUMMARY --- */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                {/* Result Count Info */}
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                    <FaInfoCircle className="text-yellow-500" />
                    <span>
                        Menampilkan <strong className="text-gray-900">{resultCount}</strong> dari <strong className="text-gray-900">{totalCount}</strong> data
                    </span>
                </div>

                {/* Active Filter Pills (Clean Look) */}
                <div className="flex flex-wrap gap-2">
                    {safeFilters.search && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-xs font-medium">
                            Search: {safeFilters.search}
                        </span>
                    )}
                    {safeFilters.status !== 'all' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">
                            {safeFilters.status === 'sent' ? 'Terkirim' : 'Belum'}
                        </span>
                    )}
                    {safeFilters.date !== 'all' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-xs font-medium">
                            {safeFilters.date === 'today' ? 'Hari Ini' : safeFilters.date === 'week' ? 'Minggu Ini' : 'Bulan Ini'}
                        </span>
                    )}
                    {safeFilters.participant !== 'all' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-medium">
                            {safeFilters.participant === 'small' ? '1-10 Org' : safeFilters.participant === 'medium' ? '11-20 Org' : '> 20 Org'}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
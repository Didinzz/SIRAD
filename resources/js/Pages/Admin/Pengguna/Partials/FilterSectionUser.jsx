import React, { useState, useEffect, useRef } from 'react';
import {
    FaFilter, FaRedo, FaSearch, FaInfoCircle, FaTimesCircle, FaUserShield, FaListOl
} from 'react-icons/fa';

export default function FilterSectionUser({
    filters,
    onFilterChange,
    onSearch,
    onReset,
    resultCount,
    totalCount,
    loading
}) {
    const [localSearch, setLocalSearch] = useState(filters.search || '');
    const debounceTimer = useRef(null);

    // --- LOGIC DEBOUNCE SEARCH ---
    useEffect(() => {
        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            if (localSearch !== filters.search) {
                onSearch(localSearch);
            }
        }, 800);

        return () => clearTimeout(debounceTimer.current);
    }, [localSearch, filters.search, onSearch]);

    // Sinkronisasi saat reset
    useEffect(() => {
        setLocalSearch(filters.search || '');
    }, [filters.search]);

    const safeFilters = {
        search: localSearch,
        role: filters.role || '',
        per_page: filters.per_page || '10',
    };

    // Hitung filter aktif (selain default)
    const activeFiltersCount = [
        safeFilters.role !== '',
        safeFilters.per_page !== '10' // Jika bukan default 10, hitung sebagai filter aktif
    ].filter(Boolean).length + (safeFilters.search ? 1 : 0);

    const handleClearSearch = () => {
        setLocalSearch('');
        onSearch('');
    };

    // --- HELPER COMPONENT: CUSTOM SELECT ---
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
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
        </div>
    );

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">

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
                        <p className="text-xs text-gray-500 mt-0.5">Cari dan saring data pengguna</p>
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

            {/* --- INPUTS GRID (3 Kolom) --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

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
                            placeholder="Nama, NIP, atau Email..."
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

                {/* 2. ROLE FILTER */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Role Pengguna</label>
                    <FilterSelect
                        icon={FaUserShield}
                        value={safeFilters.role}
                        onChange={(e) => onFilterChange('role', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: '', label: 'Semua Role' },
                            { value: 'admin', label: 'Administrator' },
                            { value: 'notulis', label: 'Notulis' }
                        ]}
                    />
                </div>

                {/* 3. PER PAGE FILTER */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Baris Per Halaman</label>
                    <FilterSelect
                        icon={FaListOl}
                        value={safeFilters.per_page}
                        onChange={(e) => onFilterChange('per_page', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: '5', label: '5 Data' },
                            { value: '10', label: '10 Data' },
                            { value: '15', label: '15 Data' },
                            { value: '25', label: '25 Data' },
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
                        Menampilkan <strong className="text-gray-900">{resultCount}</strong> dari <strong className="text-gray-900">{totalCount}</strong> pengguna
                    </span>
                </div>

                {/* Active Filter Pills */}
                <div className="flex flex-wrap gap-2">
                    {safeFilters.search && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-xs font-medium">
                            Search: {safeFilters.search}
                        </span>
                    )}
                    {safeFilters.role && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">
                            Role: {safeFilters.role}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
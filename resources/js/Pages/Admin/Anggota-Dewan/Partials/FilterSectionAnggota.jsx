import React, { useState, useEffect, useRef } from 'react';
import {
    FaFilter, FaRedo, FaSearch, FaInfoCircle, FaTimesCircle, FaListOl, FaSitemap, FaUserTie
} from 'react-icons/fa';

export default function FilterSectionAnggota({
    filters,
    onFilterChange,
    onSearch,
    onReset,
    akds, // Data untuk dropdown AKD
    resultCount,
    totalCount,
    loading
}) {
    const [localSearch, setLocalSearch] = useState(filters.search || '');
    const debounceTimer = useRef(null);

    // Debounce Search
    useEffect(() => {
        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            if (localSearch !== filters.search) {
                onSearch(localSearch);
            }
        }, 800);
        return () => clearTimeout(debounceTimer.current);
    }, [localSearch, filters.search, onSearch]);

    // Sync Reset
    useEffect(() => {
        setLocalSearch(filters.search || '');
    }, [filters.search]);

    const safeFilters = {
        search: localSearch,
        akd_id: filters.akd_id || '',
        posisi: filters.posisi || '',
        per_page: filters.per_page || '10',
    };

    const activeFiltersCount = [
        safeFilters.akd_id !== '',
        safeFilters.posisi !== '',
        safeFilters.per_page !== '10'
    ].filter(Boolean).length + (safeFilters.search ? 1 : 0);

    const handleClearSearch = () => {
        setLocalSearch('');
        onSearch('');
    };

    // Helper Component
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
            {/* Header */}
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
                        <p className="text-xs text-gray-500 mt-0.5">Cari dan saring anggota dewan</p>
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

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">

                {/* 1. Search */}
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
                            placeholder="Nama, Email, Kontak..."
                            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block transition-colors disabled:bg-gray-100"
                            disabled={loading}
                        />
                        {safeFilters.search && (
                            <button onClick={handleClearSearch} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer">
                                <FaTimesCircle />
                            </button>
                        )}
                    </div>
                </div>

                {/* 2. Filter AKD */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Unit Kerja (AKD)</label>
                    <FilterSelect
                        icon={FaSitemap}
                        value={safeFilters.akd_id}
                        onChange={(e) => onFilterChange('akd_id', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: '', label: 'Semua AKD' },
                            ...akds.map(akd => ({ value: akd.id, label: akd.nama }))
                        ]}
                    />
                </div>

                {/* 3. Filter Posisi */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Posisi / Jabatan</label>
                    <FilterSelect
                        icon={FaUserTie}
                        value={safeFilters.posisi}
                        onChange={(e) => onFilterChange('posisi', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: '', label: 'Semua Posisi' },
                            { value: 'Ketua', label: 'Ketua' },
                            { value: 'Wakil Ketua', label: 'Wakil Ketua' },
                            { value: 'Anggota', label: 'Anggota' },
                        ]}
                    />
                </div>

                {/* 4. Per Page */}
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
                            { value: '25', label: '25 Data' },
                            { value: '50', label: '50 Data' }
                        ]}
                    />
                </div>
            </div>

            {/* Summary */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                    <FaInfoCircle className="text-yellow-500" />
                    <span>
                        Menampilkan <strong className="text-gray-900">{resultCount}</strong> dari <strong className="text-gray-900">{totalCount}</strong> anggota
                    </span>
                </div>

                {/* Active Pills */}
                <div className="flex flex-wrap gap-2">
                    {safeFilters.search && <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-yellow-100 text-yellow-800">Search: {safeFilters.search}</span>}
                    {safeFilters.akd_id && <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800">AKD Aktif</span>}
                    {safeFilters.posisi && <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800">{safeFilters.posisi}</span>}
                </div>
            </div>
        </div>
    );
}
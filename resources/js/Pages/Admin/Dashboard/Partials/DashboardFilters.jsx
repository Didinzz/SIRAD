import React from 'react';
import {
    FaFilter, FaRedo, FaCalendarAlt, FaCheckCircle, FaInfoCircle, FaClock
} from 'react-icons/fa';

export default function DashboardFilters({ filters, onFilterChange, onReset, loading }) {

    // Hitung filter aktif (selain default)
    const activeFiltersCount = [
        filters.period !== 'month',
        filters.status !== 'all',
    ].filter(Boolean).length;

    // --- HELPER COMPONENT: CUSTOM SELECT ---
    // (Sama persis dengan yang ada di FilterSectionMitra/Anggota)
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

    // Helper untuk label pill
    const getPeriodLabel = (p) => {
        switch (p) {
            case 'today': return 'Hari Ini';
            case 'week': return 'Minggu Ini';
            case 'year': return 'Tahun Ini';
            case 'all': return 'Semua Waktu';
            default: return 'Bulan Ini';
        }
    };

    const getStatusLabel = (s) => {
        switch (s) {
            case 'draft': return 'Draft';
            case 'terjadwal': return 'Terjadwal';
            case 'selesai': return 'Selesai';
            default: return 'Semua Status';
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6 transition-all hover:shadow-md">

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
                        <h3 className="text-lg font-bold text-gray-900 leading-tight">Filter Statistik</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Sesuaikan tampilan dashboard</p>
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

            {/* --- INPUTS GRID (2 Kolom) --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* 1. Period Filter */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Periode Waktu</label>
                    <FilterSelect
                        icon={FaCalendarAlt}
                        value={filters.period}
                        onChange={(e) => onFilterChange('period', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: 'today', label: 'Hari Ini' },
                            { value: 'week', label: 'Minggu Ini' },
                            { value: 'month', label: 'Bulan Ini' },
                            { value: 'year', label: 'Tahun Ini' },
                            { value: 'all', label: 'Semua Waktu' },
                        ]}
                    />
                </div>

                {/* 2. Status Filter */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Status Rapat</label>
                    <FilterSelect
                        icon={FaCheckCircle}
                        value={filters.status}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        disabled={loading}
                        options={[
                            { value: 'all', label: 'Semua Status' },
                            { value: 'draft', label: 'Draft / Konsep' },
                            { value: 'terjadwal', label: 'Terjadwal' },
                            { value: 'selesai', label: 'Selesai' },
                        ]}
                    />
                </div>
            </div>

            {/* --- FOOTER SUMMARY --- */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                {/* Info Text */}
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                    <FaInfoCircle className="text-yellow-500" />
                    <span>
                        Menampilkan data berdasarkan filter yang dipilih.
                    </span>
                </div>

                {/* Active Filter Pills */}
                <div className="flex flex-wrap gap-2">
                    {filters.period !== 'month' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-xs font-medium">
                            <FaClock className="text-[10px]" />
                            {getPeriodLabel(filters.period)}
                        </span>
                    )}
                    {filters.status !== 'all' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">
                            <FaCheckCircle className="text-[10px]" />
                            {getStatusLabel(filters.status)}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
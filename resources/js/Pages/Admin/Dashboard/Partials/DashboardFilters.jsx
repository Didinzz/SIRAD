import React from 'react';
import { FaFilter, FaRedo, FaCalendarAlt, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';

export default function DashboardFilters({ filters, onFilterChange, onReset, loading }) {
    const activeFiltersCount = [
        filters.period !== 'month',
        filters.status !== 'all',
    ].filter(Boolean).length;

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 transition-all hover:shadow-md">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-3 mb-4 sm:mb-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center relative shadow-lg">
                        <FaFilter className="text-white text-sm" />
                        {activeFiltersCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                                {activeFiltersCount}
                            </span>
                        )}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Filter Dashboard</h3>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Period Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaCalendarAlt className="text-yellow-500 text-sm" />
                        Periode Data
                    </label>
                    <select
                        value={filters.period}
                        onChange={(e) => onFilterChange('period', e.target.value)}
                        disabled={loading}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 bg-white"
                    >
                        <option value="today"> Hari Ini</option>
                        <option value="week">Minggu Ini</option>
                        <option value="month">Bulan Ini</option>
                        <option value="year">Tahun Ini</option>
                        <option value="all">Semua Periode</option>
                    </select>
                </div>

                {/* Status Filter */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FaCheckCircle className="text-yellow-500 text-sm" />
                        Status Rapat
                    </label>
                    <select
                        value={filters.status}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        disabled={loading}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 bg-white"
                    >
                        <option value="all">Semua Status</option>
                        <option value="draft">Draft</option>
                        <option value="terjadwal">Terjadwal</option>
                        <option value="selesai">Selesai</option>
                    </select>
                </div>
            </div>

            {/* Active Filters Pills */}
            {activeFiltersCount > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                        <FaInfoCircle className="text-yellow-500 text-sm" />
                        <span className="text-sm text-gray-600 font-medium">Filter Aktif:</span>
                        <div className="flex flex-wrap gap-2">
                            {filters.period !== 'month' && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-50 border border-yellow-200 rounded-full text-xs font-medium text-yellow-700">
                                    <FaCalendarAlt />
                                    {filters.period === 'today' && 'Hari Ini'}
                                    {filters.period === 'week' && 'Minggu Ini'}
                                    {filters.period === 'year' && 'Tahun Ini'}
                                    {filters.period === 'all' && 'Semua'}
                                </span>
                            )}
                            {filters.status !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-50 border border-yellow-200 rounded-full text-xs font-medium text-yellow-700">
                                    <FaCheckCircle />
                                    {filters.status === 'draft' && 'Draft'}
                                    {filters.status === 'terjadwal' && 'Terjadwal'}
                                    {filters.status === 'selesai' && 'Selesai'}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
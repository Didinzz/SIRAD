import React from 'react';
import { FaFilter, FaRedo, FaSearch, FaCheckCircle, FaCalendarAlt, FaUsers, FaInfoCircle } from 'react-icons/fa';

export default function FilterSection({ filters, onFilterChange, onReset, resultCount, totalCount, loading }) {
    // Pastikan nilai filter tidak null
    const safeFilters = {
        search: filters.search || '',
        status: filters.status || 'all',
        date: filters.date || 'all',
        participant: filters.participant || 'all'
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-3 mb-4 sm:mb-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                        <FaFilter className="text-white text-sm" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Filter & Pencarian</h3>
                </div>

                <button
                    onClick={onReset}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg font-semibold text-sm hover:bg-red-100 hover:border-red-300 transition-all duration-200 disabled:opacity-50"
                >
                    <FaRedo className="text-sm" />
                    Reset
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
                    <input
                        type="text"
                        value={safeFilters.search}
                        onChange={(e) => onFilterChange('search', e.target.value)}
                        placeholder="Cari berdasarkan judul rapat..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors duration-200"
                        disabled={loading}
                    />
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
                        <option value="sent">Sudah Terkirim</option>
                        <option value="unsent">Belum Terkirim</option>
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
                        <option value="today">Hari Ini</option>
                        <option value="week">Minggu Ini</option>
                        <option value="month">Bulan Ini</option>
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
                        <option value="small">1-10 Peserta</option>
                        <option value="medium">11-20 Peserta</option>
                        <option value="large">21+ Peserta</option>
                    </select>
                </div>
            </div>

            {/* Filter Summary */}
            <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-gray-600">
                <FaInfoCircle className="text-yellow-500" />
                <span>
                    Menampilkan <strong className="text-yellow-600">{resultCount}</strong> dari{' '}
                    <strong className="text-yellow-600">{totalCount}</strong> rapat
                </span>
            </div>
        </div>
    );
}
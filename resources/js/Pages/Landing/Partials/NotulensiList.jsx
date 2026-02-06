import React, { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { FaFileAlt, FaSearch, FaFileDownload, FaEye, FaChevronLeft, FaChevronRight, FaSpinner } from 'react-icons/fa';

// Daftar Jenis Rapat sesuai request
const JENIS_RAPAT = [
    'Rapat Paripurna DPRD',
    'Rapat Banmus',
    'Rapat Banggar',
    'Rapat Bapemperda',
    'Rapat Konsultasi',
    'Rapat Komisi 1',
    'Rapat Komisi 2',
    'Rapat Komisi 3',
    'Rapat Gabungan Komisi',
    'Rapat Pansus dan Panja',
    'Rapat Badan Kehormatan',
    'Rapat Pimpinan'
];

export default function NotulensiList({ notulensiData, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || 'all');
    const [loading, setLoading] = useState(false);

    // Ref untuk debounce search
    const debounceTimer = useRef(null);

    // Fungsi Filter Server-side
    const applyFilter = (newSearch, newCategory, url = null) => {
        setLoading(true);

        // Jika ada URL (dari pagination), gunakan itu. Jika tidak, gunakan route default.
        const targetUrl = url || '/'; // Sesuaikan jika route landing page Anda bukan '/'

        router.get(targetUrl, {
            search: newSearch,
            category: newCategory === 'all' ? '' : newCategory
        }, {
            preserveScroll: true, // Agar tidak scroll ke paling atas halaman
            preserveState: true,
            only: ['notulensiData', 'filters'], // Hanya refresh data yang perlu
            onFinish: () => setLoading(false)
        });
    };

    // Handler Search dengan Debounce 500ms
    const handleSearch = (e) => {
        const val = e.target.value;
        setSearch(val);

        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            applyFilter(val, category);
        }, 500);
    };

    // Handler Kategori (Langsung Filter)
    const handleCategoryChange = (e) => {
        const val = e.target.value;
        setCategory(val);
        applyFilter(search, val);
    };

    // Handler Pagination
    const handlePageChange = (linkUrl) => {
        if (!linkUrl) return;
        applyFilter(search, category, linkUrl);
    };

    return (
        <section id="notulensi" className="py-32 bg-gray-50">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-full text-yellow-700 font-bold text-xs uppercase tracking-wider mb-4">
                        <FaFileAlt /> Dokumentasi Publik
                    </div>
                    <h2 className="font-space font-black text-4xl lg:text-5xl text-gray-900 mb-4">Dokumentasi Rapat Terkini</h2>
                    <p className="text-xl text-gray-500 max-w-2xl mx-auto">Akses penuh ke seluruh dokumentasi rapat DPRD untuk publik.</p>
                </div>

                {/* Table Wrapper */}
                <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">

                    {/* Controls */}
                    <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-white">

                        {/* Search Input */}
                        <div className="relative w-full md:w-96">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                {loading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
                            </div>
                            <input
                                type="text"
                                value={search}
                                onChange={handleSearch}
                                placeholder="Cari judul rapat..."
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all font-semibold text-gray-700 placeholder-gray-400 focus:outline-none"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-3 w-full md:w-auto">
                            <div className="relative w-full md:w-64">
                                <select
                                    value={category}
                                    onChange={handleCategoryChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-semibold text-gray-700 focus:ring-2 focus:ring-yellow-400 outline-none cursor-pointer appearance-none"
                                >
                                    <option value="all">Semua Kategori</option>
                                    {JENIS_RAPAT.map((jenis, index) => (
                                        <option key={index} value={jenis}>{jenis}</option>
                                    ))}
                                </select>
                                {/* Custom Arrow */}
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 text-xs">
                                    ▼
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto relative min-h-[300px]">
                        {/* Loading Overlay */}
                        {loading && (
                            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-2">
                                    <FaSpinner className="animate-spin text-yellow-500 text-2xl" />
                                    <span className="text-xs font-bold text-gray-500">Memuat data...</span>
                                </div>
                            </div>
                        )}

                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-8 py-6 text-xs font-extrabold text-gray-500 uppercase tracking-wider">Tanggal</th>
                                    <th className="px-8 py-6 text-xs font-extrabold text-gray-500 uppercase tracking-wider">Judul Rapat</th>
                                    <th className="px-8 py-6 text-xs font-extrabold text-gray-500 uppercase tracking-wider">Kategori</th>
                                    <th className="px-8 py-6 text-xs font-extrabold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {notulensiData.data.length > 0 ? (
                                    notulensiData.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-yellow-50/50 transition-colors group">
                                            <td className="px-8 py-6 align-middle whitespace-nowrap">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-xl flex flex-col items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                                                        <span className="text-lg font-black leading-none">{item.day}</span>
                                                        <span className="text-[10px] font-bold uppercase opacity-90">{item.month}</span>
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-gray-500 text-sm">{new Date().getFullYear()}</span>
                                                        <span className="text-xs text-gray-400">{item.time}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 align-middle">
                                                <h4 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-yellow-600 transition-colors">{item.title}</h4>
                                                <p className="text-sm text-gray-500 line-clamp-1 max-w-md">{item.location} • {item.summary}</p>
                                            </td>
                                            <td className="px-8 py-6 align-middle">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 border border-gray-200 whitespace-nowrap">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 align-middle text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <a
                                                        href={item.download_url}
                                                        download
                                                        target="_blank"
                                                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border-2 border-gray-200 text-gray-400 hover:border-yellow-400 hover:bg-yellow-400 hover:text-white transition-all shadow-sm"
                                                        title="Download PDF"
                                                    >
                                                        <FaFileDownload />
                                                    </a>
                                                    <a
                                                        href={item.view_url}
                                                        target="_blank"
                                                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border-2 border-gray-200 text-gray-400 hover:border-blue-400 hover:bg-blue-400 hover:text-white transition-all shadow-sm"
                                                        title="Lihat Dokumen"
                                                    >
                                                        <FaEye />
                                                    </a>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-8 py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center justify-center gap-3">
                                                <FaFileAlt className="text-4xl text-gray-300" />
                                                <p>Tidak ada dokumen yang ditemukan.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer */}
                    <div className="p-6 bg-white border-t border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between">
                        <p className="text-sm font-semibold text-gray-500">
                            Menampilkan {notulensiData.from || 0}-{notulensiData.to || 0} dari {notulensiData.total} dokumen
                        </p>

                        <div className="flex gap-2">
                            {/* Previous Button */}
                            <button
                                onClick={() => handlePageChange(notulensiData.prev_page_url)}
                                disabled={!notulensiData.prev_page_url || loading}
                                className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-gray-200 text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:border-yellow-400 hover:text-yellow-600 transition-all"
                            >
                                <FaChevronLeft />
                            </button>

                            {/* Current Page Info (Simple Version) */}
                            <div className="px-4 h-10 flex items-center justify-center rounded-xl bg-yellow-50 text-yellow-700 font-bold border border-yellow-100">
                                Halaman {notulensiData.current_page}
                            </div>

                            {/* Next Button */}
                            <button
                                onClick={() => handlePageChange(notulensiData.next_page_url)}
                                disabled={!notulensiData.next_page_url || loading}
                                className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-gray-200 text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:border-yellow-400 hover:text-yellow-600 transition-all"
                            >
                                <FaChevronRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
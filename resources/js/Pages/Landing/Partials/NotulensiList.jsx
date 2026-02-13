import React, { useState, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';
import {
    FaFileAlt, FaSearch, FaSpinner, FaFilter, FaMapMarkerAlt,
    FaEye, FaFileDownload, FaChevronLeft, FaChevronRight, FaArrowRight
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotulensiList({ notulensiData, filters, jenisRapatList }) {
    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || 'all');
    const [loading, setLoading] = useState(false);
    const debounceTimer = useRef(null);

    useEffect(() => {
        setSearch(filters.search || '');
        setCategory(filters.category || 'all');
    }, [filters]);

    const applyFilter = (newSearch, newCategory, url = null) => {
        setLoading(true);
        router.get(url || window.location.pathname, {
            search: newSearch,
            category: newCategory === 'all' ? '' : newCategory
        }, {
            preserveScroll: true,
            preserveState: true,
            only: ['notulensiData', 'filters'],
            onFinish: () => setLoading(false),
            replace: true
        });
    };

    const handleSearch = (e) => {
        const val = e.target.value;
        setSearch(val);
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => applyFilter(val, category), 500);
    };

    // --- VARIANT ANIMASI ---

    // Animasi untuk Header (Masuk dari Kanan/Kiri)
    const headerLeft = {
        hidden: { opacity: 0, x: -50 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
    };

    const headerRight = {
        hidden: { opacity: 0, x: 50 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.8, delay: 0.2, ease: "easeOut" } }
    };

    // Animasi untuk Kartu (Masuk & Keluar)
    const cardVariants = {
        offscreen: {
            opacity: 0,
            y: 50,
            scale: 0.9,
            transition: { duration: 0.4 }
        },
        onscreen: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                type: "spring",
                bounce: 0.4,
                duration: 0.8
            }
        }
    };

    // Animasi untuk Pagination (Fade Up)
    const footerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.3 } }
    };

    return (
        <section id="notulensi" className="py-40 bg-white relative overflow-hidden">
            {/* Background Abstract Grid */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#ecc94b 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">

                {/* Header Section: Mengganti Reveal dengan motion.div */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-12 mb-24">
                    <motion.div
                        variants={headerLeft}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.5 }}
                        className="relative"
                    >
                        <span className="text-yellow-500 font-black text-8xl opacity-10 absolute -top-12 -left-8 select-none">DOCS</span>
                        <h2 className="font-black text-6xl lg:text-7xl text-gray-800 tracking-tighter relative z-10">
                            Arsip <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-500">
                                Dokumentasi
                            </span>
                        </h2>
                    </motion.div>

                    <motion.div
                        variants={headerRight}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.5 }}
                        className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto bg-gray-50 p-3 rounded-[32px] border border-gray-100 shadow-inner"
                    >
                        <div className="relative flex-1">
                            <input
                                type="text" value={search} onChange={handleSearch}
                                placeholder="Cari kata kunci..."
                                className="w-full lg:w-64 pl-6 pr-12 py-4 bg-transparent border-none focus:ring-0 font-bold text-gray-700 placeholder-gray-400"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-yellow-500">
                                {loading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
                            </div>
                        </div>
                        <div className="h-10 w-px bg-gray-200 hidden sm:block self-center"></div>
                        <select
                            value={category}
                            onChange={(e) => { setCategory(e.target.value); applyFilter(search, e.target.value); }}
                            className="pl-6 pr-10 py-4 bg-transparent border-none font-black text-xs uppercase tracking-widest text-gray-500 focus:ring-0 cursor-pointer appearance-none"
                        >
                            <option value="all">Semua Kategori</option>
                            {jenisRapatList?.map((jenis) => (
                                <option key={jenis.id} value={jenis.id}>{jenis.nama}</option>
                            ))}
                        </select>
                    </motion.div>
                </div>

                {/* --- Bento-Style Offset Grid --- */}
                <div className="relative min-h-[600px]">
                    <AnimatePresence mode="wait">
                        {notulensiData.data.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-24 gap-x-12">
                                {notulensiData.data.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial="offscreen"
                                        whileInView="onscreen"
                                        // PENGATURAN KELUAR MASUK:
                                        viewport={{
                                            once: false, // Animasi dipicu setiap kali masuk layar
                                            amount: 0.2  // Memicu saat 20% kartu terlihat
                                        }}
                                        variants={cardVariants}
                                        className={`relative group ${index % 2 !== 0 ? 'md:mt-32' : ''}`}
                                    >
                                        <div className="absolute -top-16 -left-4 text-9xl font-black text-gray-50 transition-colors group-hover:text-yellow-50 z-0 select-none">
                                            0{index + 1 + (notulensiData.current_page - 1) * 4}
                                        </div>

                                        <div className="relative z-10 bg-white border border-gray-100 rounded-[40px] p-10 shadow-sm group-hover:shadow-[0_40px_80px_-15px_rgba(236,201,75,0.2)] transition-all duration-700 group-hover:-translate-y-4 overflow-hidden">
                                            <div className="flex justify-between items-center mb-10">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 rounded-2xl bg-yellow-400 flex flex-col items-center justify-center text-white shadow-lg shadow-yellow-400/30">
                                                        <span className="text-xl font-black leading-none">{item.day}</span>
                                                        <span className="text-[9px] font-bold uppercase">{item.month}</span>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Arsip Rapat</p>
                                                        <p className="text-xs font-bold text-gray-500">Gorontalo, 2024</p>
                                                    </div>
                                                </div>
                                                <div className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center text-gray-300 group-hover:border-yellow-400 group-hover:text-yellow-400 transition-all rotate-45 group-hover:rotate-0">
                                                    <FaArrowRight size={14} />
                                                </div>
                                            </div>

                                            <div className="space-y-4 mb-10">
                                                <h4 className="text-2xl font-black text-gray-800 leading-tight group-hover:text-yellow-600 transition-colors">
                                                    {item.title}
                                                </h4>
                                                <p className="text-sm text-gray-400 leading-relaxed line-clamp-3 font-medium">
                                                    {item.summary}
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap gap-3 mb-10">
                                                <span className="px-3 py-1 bg-gray-50 rounded-lg text-[9px] font-black text-gray-400 uppercase tracking-widest border border-gray-100 group-hover:border-yellow-100 group-hover:text-yellow-500">
                                                    {item.category}
                                                </span>
                                                <span className="px-3 py-1 bg-gray-50 rounded-lg text-[9px] font-black text-gray-400 uppercase tracking-widest border border-gray-100 flex items-center gap-1.5">
                                                    <FaMapMarkerAlt size={8} /> {item.location}
                                                </span>
                                            </div>

                                            <div className="flex gap-3">
                                                <a href={item.view_url} target="_blank" className="flex-1 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-100 transition-all text-center">
                                                    Pratinjau
                                                </a>
                                                <a href={item.download_url} download className="flex-1 py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest text-center shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 transition-all">
                                                    Unduh PDF
                                                </a>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-40 text-center">
                                <h3 className="text-2xl font-black text-gray-300 uppercase tracking-widest">Arsip Kosong</h3>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* --- Floating Pagination: Mengganti Reveal dengan motion.div --- */}
                <motion.div
                    variants={footerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 1 }}
                    className="mt-40 flex justify-center"
                >
                    <div className="flex items-center gap-8 bg-gray-50 px-8 py-4 rounded-full border border-gray-100 shadow-sm">
                        <button
                            onClick={() => applyFilter(search, category, notulensiData.prev_page_url)}
                            disabled={!notulensiData.prev_page_url || loading}
                            className="text-gray-400 hover:text-yellow-500 transition-colors disabled:opacity-20"
                        >
                            <FaChevronLeft />
                        </button>

                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-black text-gray-800">{notulensiData.current_page}</span>
                            <span className="w-10 h-[2px] bg-yellow-400"></span>
                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{notulensiData.last_page} Halaman</span>
                        </div>

                        <button
                            onClick={() => applyFilter(search, category, notulensiData.next_page_url)}
                            disabled={!notulensiData.next_page_url || loading}
                            className="text-gray-400 hover:text-yellow-500 transition-colors disabled:opacity-20"
                        >
                            <FaChevronRight />
                        </button>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
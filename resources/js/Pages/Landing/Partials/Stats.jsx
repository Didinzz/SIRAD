import React, { useEffect } from 'react';
import { router } from '@inertiajs/react'; // Pastikan router diimport jika belum
import ReactECharts from 'echarts-for-react';
import { FaChartLine, FaTrophy, FaUsers, FaCalendarAlt } from 'react-icons/fa';
import { GiPieChart } from 'react-icons/gi';
import { motion } from 'framer-motion';
import CountUp from '@/Components/CountUp';

export default function Stats({ stats, selectedYear, availableYears }) {
    const trendData = stats?.trend || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const distData = stats?.distribution || [];
    const summary = stats?.summary || { total_rapat: 0, total_dokumen: 0, persentase_hadir: '0%' };

    const handleYearChange = (e) => {
        const year = e.target.value;
        router.get(window.location.pathname,
            { year: year },
            {
                preserveScroll: true,
                only: ['stats'],
            }
        );
    };

    // Variabel Animasi Reusable
    const fadeInUp = {
        hidden: { opacity: 0, y: 40, scale: 0.95 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
        }
    };

    const fadeInLeft = {
        hidden: { opacity: 0, x: -50 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.8, ease: "easeOut" }
        }
    };

    const fadeInRight = {
        hidden: { opacity: 0, x: 50 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.8, ease: "easeOut" }
        }
    };

    // Konfigurasi Chart tetap (trendOption & pieOption)
    const trendOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderColor: '#fbbf24',
            textStyle: { color: '#fff' }
        },
        grid: { top: '15%', left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
            axisLine: { lineStyle: { color: '#4b5563' } },
            axisLabel: { color: '#9ca3af' }
        },
        yAxis: {
            type: 'value',
            splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
            axisLabel: { color: '#9ca3af' }
        },
        series: [{
            name: 'Rapat Terlaksana',
            type: 'line',
            smooth: true,
            data: trendData,
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: { color: '#fbbf24', borderColor: '#111827', borderWidth: 2 },
            lineStyle: { width: 4, color: '#fbbf24' },
            areaStyle: {
                color: {
                    type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(251, 191, 36, 0.3)' },
                        { offset: 1, color: 'rgba(251, 191, 36, 0)' }
                    ]
                }
            }
        }]
    };

    const pieOption = {
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            textStyle: { color: '#fff' }
        },
        legend: {
            bottom: '0%',
            left: 'center',
            textStyle: { color: '#9ca3af', fontSize: 10 },
            itemGap: 10
        },
        series: [{
            name: 'Jenis Rapat',
            type: 'pie',
            radius: ['45%', '70%'],
            center: ['50%', '40%'],
            avoidLabelOverlap: false,
            itemStyle: { borderRadius: 8, borderColor: '#030712', borderWidth: 4 },
            label: { show: false },
            color: ['#fbbf24', '#60a5fa', '#34d399', '#f87171', '#a78bfa'],
            data: distData.length > 0 ? distData : [{ value: 0, name: 'No Data' }]
        }]
    };

    return (
        <section id="stats" className="py-32 relative bg-gray-950 overflow-hidden">
            {/* Dekorasi Latar Belakang */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-yellow-500/5 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Header Section dengan whileInView */}
                <motion.div
                    variants={fadeInUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.3 }}
                    className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16"
                >
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-500 font-bold text-[10px] uppercase tracking-[0.3em] mb-4">
                            <FaChartLine /> Transparansi Publik
                        </div>
                        <h2 className="font-black text-4xl md:text-5xl text-white tracking-tighter">
                            Statistik <span className="text-yellow-500 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-500">Produktivitas.</span>
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-2 rounded-2xl">
                            <div className="pl-4 text-gray-500">
                                <FaCalendarAlt size={14} />
                            </div>
                            <select
                                value={selectedYear}
                                onChange={handleYearChange}
                                className="bg-transparent border-none text-white font-black text-xs uppercase tracking-widest focus:ring-0 cursor-pointer pr-10"
                            >
                                {availableYears?.map(y => (
                                    <option key={y} value={y} className="bg-gray-900 text-white">Tahun {y}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex gap-4">
                            {[
                                { label: 'Total Rapat', val: summary.total_rapat, color: 'text-white' },
                                { label: 'Dokumen', val: summary.total_dokumen, color: 'text-yellow-400' }
                            ].map((item, idx) => (
                                <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-5 min-w-[150px] backdrop-blur-md">
                                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">{item.label}</p>
                                    <p className={`text-4xl font-black ${item.color} tracking-tighter`}>
                                        <CountUp to={item.val} duration={2} />
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Trend Chart - Masuk dari Kiri */}
                    <motion.div
                        variants={fadeInLeft}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.2 }}
                        className="lg:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-[35px] p-8 h-full shadow-2xl"
                    >
                        <div className="flex items-center justify-between mb-10">
                            <h3 className="text-xl font-bold text-white flex items-center gap-3">
                                <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-500"><FaTrophy size={14} /></div>
                                Tren Aktivitas Tahunan
                            </h3>
                            <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-gray-500 border border-white/10 uppercase">
                                Periode {selectedYear}
                            </div>
                        </div>
                        <div className="h-[350px] w-full">
                            <ReactECharts option={trendOption} style={{ height: '100%' }} />
                        </div>
                    </motion.div>

                    {/* Distribution Chart - Masuk dari Kanan */}
                    <motion.div
                        variants={fadeInRight}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.2 }}
                        className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[35px] p-8 h-full shadow-2xl"
                    >
                        <h3 className="text-xl font-bold text-white flex items-center gap-3 mb-10">
                            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><GiPieChart size={14} /></div>
                            Jenis Kegiatan
                        </h3>
                        <div className="h-[350px] w-full">
                            <ReactECharts option={pieOption} style={{ height: '100%' }} />
                        </div>
                    </motion.div>
                </div>

                {/* Banner Bawah */}
                <motion.div
                    variants={fadeInUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.5 }}
                    className="mt-12 bg-gradient-to-r from-yellow-500/10 via-yellow-500/5 to-transparent border border-white/5 rounded-[30px] p-8 flex flex-col md:flex-row items-center justify-between gap-6"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl flex items-center justify-center text-gray-950 text-2xl shadow-xl shadow-yellow-500/20">
                            <FaUsers />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-xl">Akses Data Terbuka</h4>
                            <p className="text-gray-500 text-sm max-w-md">Data statistik ini diperbarui secara otomatis berdasarkan laporan notulensi rapat yang sah.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => document.getElementById('notulensi')?.scrollIntoView({ behavior: 'smooth' })}
                        className="group px-8 py-4 bg-white hover:bg-yellow-500 text-gray-900 hover:text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all duration-300 flex items-center gap-3"
                    >
                        Eksplor Dokumentasi
                        <motion.div whileHover={{ x: 5 }} transition={{ type: "spring" }}>
                            <FaChartLine />
                        </motion.div>
                    </button>
                </motion.div>

            </div>
        </section>
    );
}
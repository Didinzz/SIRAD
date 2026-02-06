import React from 'react';
import ReactECharts from 'echarts-for-react';
import { FaChartLine, FaTrophy, FaFileAlt, FaUsers } from 'react-icons/fa';
import { GiPieChart } from 'react-icons/gi';

export default function Stats({ stats }) {
    // Data Default (jika props kosong/loading)
    const trendData = stats?.trend || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const distData = stats?.distribution || [];
    const summary = stats?.summary || { total_rapat: 0, total_dokumen: 0, persentase_hadir: '0%' };

    // --- KONFIGURASI CHART 1: TREN BULANAN (Line/Area) ---
    const trendOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            borderColor: '#F6C000',
            textStyle: { color: '#fff' }
        },
        grid: { top: '15%', left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
            axisLine: { lineStyle: { color: '#6b7280' } },
            axisLabel: { color: '#9ca3af' }
        },
        yAxis: {
            type: 'value',
            splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
            axisLabel: { color: '#9ca3af' }
        },
        series: [{
            name: 'Rapat Terlaksana',
            type: 'line',
            smooth: true,
            data: trendData,
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: { color: '#F6C000', borderColor: '#fff', borderWidth: 2 },
            lineStyle: { width: 4, color: '#F6C000' },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(246, 192, 0, 0.5)' },
                        { offset: 1, color: 'rgba(246, 192, 0, 0.0)' }
                    ]
                }
            }
        }]
    };

    // --- KONFIGURASI CHART 2: DISTRIBUSI (Doughnut) ---
    const pieOption = {
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            textStyle: { color: '#fff' }
        },
        legend: {
            bottom: '0%',
            left: 'center',
            textStyle: { color: '#9ca3af' },
            itemGap: 15
        },
        series: [{
            name: 'Jenis Rapat',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: false,
            itemStyle: {
                borderRadius: 10,
                borderColor: '#111827', // Warna bg container
                borderWidth: 5
            },
            label: { show: false },
            labelLine: { show: false },
            // Warna custom E-SIRAD
            color: ['#F6C000', '#3B82F6', '#10B981', '#EF4444', '#8B5CF6'],
            data: distData.length > 0 ? distData : [{ value: 1, name: 'Belum ada data' }]
        }]
    };

    return (
        <section id="stats" className="py-24 relative bg-gray-950 overflow-hidden">
            {/* Background Accents */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-900/30 border border-yellow-500/30 rounded-full text-yellow-400 font-bold text-xs uppercase tracking-wider mb-3">
                            <FaChartLine className="text-sm" /> Transparansi Publik
                        </div>
                        <h2 className="font-space font-black text-3xl md:text-4xl text-white">
                            Statistik Kinerja DPRD
                        </h2>
                        <p className="text-gray-400 mt-2 max-w-xl">
                            Data real-time aktivitas dan produktivitas dewan dalam menjalankan fungsi legislasi.
                        </p>
                    </div>

                    {/* Mini Summary Cards */}
                    <div className="flex gap-4">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 min-w-[140px]">
                            <p className="text-gray-400 text-xs font-bold uppercase">Total Rapat</p>
                            <p className="text-3xl font-space font-bold text-white mt-1">{summary.total_rapat}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 min-w-[140px]">
                            <p className="text-gray-400 text-xs font-bold uppercase">Dokumen</p>
                            <p className="text-3xl font-space font-bold text-yellow-400 mt-1">{summary.total_dokumen}</p>
                        </div>
                    </div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Chart 1: Trend (Lebar) */}
                    <div className="lg:col-span-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <FaTrophy className="text-yellow-500" /> Produktivitas Bulanan
                            </h3>
                            <span className="text-xs font-medium text-gray-500 bg-gray-800 px-2 py-1 rounded-lg">Tahun 2025</span>
                        </div>
                        <div className="h-[300px] w-full">
                            <ReactECharts option={trendOption} style={{ height: '100%', width: '100%' }} />
                        </div>
                    </div>

                    {/* Chart 2: Distribution (Sempit) */}
                    <div className="lg:col-span-1 bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <GiPieChart className="text-blue-500" /> Komposisi
                            </h3>
                        </div>
                        <div className="h-[300px] w-full">
                            <ReactECharts option={pieOption} style={{ height: '100%', width: '100%' }} />
                        </div>
                    </div>
                </div>

                {/* Bottom Banner */}
                <div className="mt-8 bg-gradient-to-r from-yellow-500/20 to-transparent border border-yellow-500/30 rounded-2xl p-6 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center text-black text-xl shadow-lg shadow-yellow-500/50">
                            <FaUsers />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-lg">Akses Data Terbuka</h4>
                            <p className="text-yellow-100/80 text-sm">Masyarakat berhak mengetahui setiap keputusan yang diambil.</p>
                        </div>
                    </div>
                    <button onClick={() => document.getElementById('notulensi')?.scrollIntoView({ behavior: 'smooth' })} className="px-6 py-3 bg-white text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-colors text-sm">
                        Lihat Arsip Dokumen
                    </button>
                </div>

            </div>
        </section>
    );
}
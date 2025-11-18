import React, { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';

import { FaCalendarCheck, FaEnvelopeOpen, FaUsers, FaCheckCircle } from 'react-icons/fa';
import DashboardFilters from './Partials/DashboardFilters';
import StatCard from './Partials/StatCard';
import ActionTable from './Partials/ActionTable';
import AgendaList from './Partials/AgendaList';
import AkdChart from './Partials/Charts/AkdChart';
import StatusDistributionChart from './Partials/Charts/StatusDistributionChart';
import MonthlyTrendChart from './Partials/Charts/MonthlyTrendChart';
import ActivityFeed from './Partials/ActivityFeed';
import DashboardHeader from '@/Components/DashboardHeader';



export default function Dashboard({
    auth,
    stats,
    rapatButuhTindakan,
    agendaAkanDatang,
    chartAkd,
    aktivitasTerbaru,
    statusDistribution,
    monthlyTrend,
    filters: initialFilters = {}
}) {
    const [currentDate, setCurrentDate] = useState('');
    const [filters, setFilters] = useState({
        period: initialFilters.period || 'month',
        status: initialFilters.status || 'all',
        ...initialFilters
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const now = new Date();
        setCurrentDate(now.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }));
    }, []);


    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);

        setLoading(true);
        router.get(route('dashboard.admin'), newFilters, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setLoading(false),
        });
    };

    const handleResetFilters = () => {
        const defaultFilters = { period: 'month', status: 'all' };
        setFilters(defaultFilters);

        setLoading(true);
        router.get(route('dashboard.admin'), defaultFilters, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setLoading(false),
        });
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin E-SIRAD</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Selamat datang kembali, <span className="font-semibold">{auth.user.name}</span> • {currentDate}
                    </p>
                </div>
            }
        >
            <Head title="Dashboard" />

            <main className="p-4 md:p-6">
                <div className="max-w-7xl mx-auto space-y-6">

                    <DashboardHeader
                        userName={auth.user.name}
                        currentDate={currentDate}
                    />

                    {/* Filter Section */}
                    <DashboardFilters
                        filters={filters}
                        onFilterChange={handleFilterChange}
                        onReset={handleResetFilters}
                        loading={loading}
                    />

                    {/* Stats Cards */}
                    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Rapat Terjadwal"
                            subtitle="Bulan ini"
                            value={stats.rapat_terjadwal}
                            icon={<FaCalendarCheck className="text-xl" />}
                            color="primary"
                            trendText={`${stats.rapat_comparison}% vs bulan lalu`}
                            trendIcon={stats.rapat_comparison > 0 ? 'up' : 'down'}
                        />
                        <StatCard
                            title="Undangan Belum Terkirim"
                            subtitle="Menunggu pengiriman"
                            value={stats.undangan_pending}
                            icon={<FaEnvelopeOpen className="text-xl" />}
                            color="alert"
                            trendText="Perlu tindakan"
                            trendIcon="warn"
                        />
                        <StatCard
                            title="Rapat Selesai"
                            subtitle="Bulan ini"
                            value={stats.rapat_selesai}
                            icon={<FaCheckCircle className="text-xl" />}
                            color="success"
                            trendText="Terselesaikan"
                            trendIcon="up"
                        />
                        <StatCard
                            title="Total Pengguna"
                            subtitle="Admin + Notulis"
                            value={stats.total_pengguna}
                            icon={<FaUsers className="text-xl" />}
                            color="info"
                        />
                    </section>

                    {/* Action Table & Agenda */}
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <ActionTable items={rapatButuhTindakan} />
                        </div>
                        <div>
                            <AgendaList items={agendaAkanDatang} />
                        </div>
                    </section>

                    {/* Charts Row 1 */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <AkdChart data={chartAkd} />
                        <StatusDistributionChart data={statusDistribution} />
                    </section>

                    {/* Charts Row 2 */}
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <MonthlyTrendChart data={monthlyTrend} />
                        </div>
                        <ActivityFeed activities={aktivitasTerbaru} />
                    </section>

                </div>
            </main>
        </DashboardLayout>
    );
}
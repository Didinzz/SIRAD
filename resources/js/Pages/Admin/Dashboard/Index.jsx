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

// Import Komponen Reveal Upgrade
import Reveal from '@/Components/Reveal';
import CustomHeader from '@/Components/CustomHeader';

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
    // ... (State & Functions tetap sama) ...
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
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        }));
    }, []);

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        setLoading(true);
        router.get(route('dashboard.admin'), newFilters, {
            preserveState: true, preserveScroll: true, onFinish: () => setLoading(false),
        });
    };

    const handleResetFilters = () => {
        const defaultFilters = { period: 'month', status: 'all' };
        setFilters(defaultFilters);
        setLoading(true);
        router.get(route('dashboard.admin'), defaultFilters, {
            preserveState: true, preserveScroll: true, onFinish: () => setLoading(false),
        });
    };

    return (
        <DashboardLayout user={auth.user} header={null}>
            <Head title="Dashboard" />

            {/* CONTAINER UTAMA (Wrapper untuk semua konten agar lebarnya konsisten) */}
            <main className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12 pt-6">

                <div className="mb-12"> 
                    <CustomHeader auth={auth} currentDate={currentDate} />
                </div>

                <Reveal mode="fade-up" delay={300} className="relative -mt-24 z-10 mb-10 px-2">
                    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        <StatCard
                            title="Rapat Terjadwal"
                            subtitle="Periode ini"
                            value={stats.rapat_terjadwal}
                            icon={<FaCalendarCheck className="text-xl" />}
                            color="primary"
                            trendText={`${stats.rapat_comparison}% vs lalu`}
                            trendIcon={stats.rapat_comparison > 0 ? 'up' : 'down'}
                        />
                        <StatCard
                            title="Undangan Pending"
                            subtitle="Butuh dikirim"
                            value={stats.undangan_pending}
                            icon={<FaEnvelopeOpen className="text-xl" />}
                            color="alert"
                            trendText="Perlu tindakan"
                            trendIcon="warn"
                        />
                        <StatCard
                            title="Rapat Selesai"
                            subtitle="Terselesaikan"
                            value={stats.rapat_selesai}
                            icon={<FaCheckCircle className="text-xl" />}
                            color="success"
                            trendText="Sangat baik"
                            trendIcon="up"
                        />
                        <StatCard
                            title="Total Pengguna"
                            subtitle="Admin & Notulis"
                            value={stats.total_pengguna}
                            icon={<FaUsers className="text-xl" />}
                            color="info"
                        />
                    </section>
                </Reveal>

                {/* 3. Konten Lainnya (Filter, Table, Chart) */}
                <div className="space-y-8">

                    {/* Filter: Fade Right */}
                    <Reveal mode="fade-right" delay={100}>
                        <DashboardFilters
                            filters={filters}
                            onFilterChange={handleFilterChange}
                            onReset={handleResetFilters}
                            loading={loading}
                        />
                    </Reveal>

                    {/* Action & Agenda: Fade Left */}
                    <Reveal mode="fade-left" delay={200}>
                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <ActionTable items={rapatButuhTindakan} />
                            </div>
                            <div>
                                <AgendaList items={agendaAkanDatang} />
                            </div>
                        </section>
                    </Reveal>

                    {/* Charts Row 1: Zoom In */}
                    <Reveal mode="zoom-in" delay={100} duration={800}>
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <AkdChart data={chartAkd} />
                            <StatusDistributionChart data={statusDistribution} />
                        </section>
                    </Reveal>

                    {/* Charts Row 2: Fade Up */}
                    <Reveal mode="fade-up" delay={100} threshold={0.2}>
                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <MonthlyTrendChart data={monthlyTrend} />
                            </div>
                            <ActivityFeed activities={aktivitasTerbaru} />
                        </section>
                    </Reveal>
                </div>
            </main>
        </DashboardLayout>
    );
}
import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import Navbar from './Landing/Partials/Navbar';
import Hero from './Landing/Partials/Hero';
import Agenda from './Landing/Partials/Agneda';
import NotulensiList from './Landing/Partials/NotulensiList';
import Stats from './Landing/Partials/Stats';
import Footer from './Landing/Partials/Footer';
// (Footer & Stats bisa Anda buat sendiri dengan pola yang sama)

export default function Welcome({ agendaData, notulensiData, stats, auth, filters, jenisRapatList, selectedYear, availableYears }) {
    // const { flash, auth } = usePage().props;

    return (
        <div className="font-sans text-gray-900 antialiased bg-white">
            <Head title="E-SIRAD - DPRD Kota Gorontalo" />

            {/* 1. Navbar */}
            <Navbar auth={auth} />

            {/* 2. Hero Section */}
            <Hero />

            {/* 3. Agenda Kalender */}
            <Agenda agendaData={agendaData} />

            {/* 4. Notulensi List */}
            <NotulensiList notulensiData={notulensiData} filters={filters} jenisRapatList={jenisRapatList} />

            {/* Statistik Data */}
            <Stats stats={stats} selectedYear={selectedYear} availableYears={availableYears} />

            {/* Footer */}
            <Footer />
        </div>
    );
}
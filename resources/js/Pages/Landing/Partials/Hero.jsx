import React from 'react';
import { FaShieldAlt, FaArrowRight } from 'react-icons/fa';

export default function Hero() {
    const scrollToNotulensi = () => {
        document.getElementById('notulensi')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-white">
            {/* Background Shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-yellow-400/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-yellow-400/15 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-20 -left-20 w-[500px] h-[500px] bg-yellow-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div className="text-left space-y-8">
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-full text-yellow-700 font-bold text-sm uppercase tracking-wider hover:-translate-y-1 transition-transform cursor-default">
                            <FaShieldAlt /> Platform Resmi DPRD Kota Gorontalo
                        </div>

                        <h1 className="font-space font-extrabold text-6xl lg:text-7xl text-gray-900 leading-[1.1]">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-yellow-600">E-SIRAD</span>
                        </h1>

                        <h2 className="font-bold text-3xl text-gray-700">
                            Transparansi Digital untuk Demokrasi Modern
                        </h2>

                        <p className="text-xl text-gray-500 leading-relaxed max-w-lg">
                            Platform revolusioner yang menghadirkan transparansi penuh dalam pengelolaan rapat DPRD. Akses real-time ke jadwal, notulensi, dan dokumentasi lengkap.
                        </p>

                        <div className="flex flex-wrap gap-4">
                            <button onClick={scrollToNotulensi} className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white font-bold text-lg rounded-full shadow-xl shadow-yellow-500/30 hover:-translate-y-1 hover:shadow-2xl transition-all flex items-center gap-3">
                                Jelajahi Notulensi <FaArrowRight />
                            </button>
                            <button className="px-8 py-4 bg-white text-gray-800 border-2 border-gray-200 font-bold text-lg rounded-full hover:border-yellow-400 hover:text-yellow-600 hover:-translate-y-1 transition-all">
                                Pelajari Fitur
                            </button>
                        </div>
                    </div>

                    {/* Visual Dashboard Mockup (CSS Only) */}
                    <div className="relative hidden lg:block">
                        <div className="bg-white rounded-3xl p-6 shadow-2xl border border-gray-100 transform rotate-y-12 rotate-z-2 hover:rotate-0 transition-all duration-700">
                            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-t-3xl"></div>
                            {/* ... Isi Mockup Sederhana ... */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center border-b pb-4">
                                    <div className="h-8 w-32 bg-gray-100 rounded-lg"></div>
                                    <div className="h-8 w-8 bg-green-100 rounded-full"></div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-24 bg-gray-50 rounded-xl border border-gray-100 p-4">
                                            <div className="h-8 w-8 bg-yellow-100 rounded-lg mb-2"></div>
                                            <div className="h-4 w-16 bg-gray-200 rounded"></div>
                                        </div>
                                    ))}
                                </div>
                                <div className="h-40 bg-gray-50 rounded-xl border border-gray-100"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
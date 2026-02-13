import React from 'react';
import { FaShieldAlt, FaArrowRight, FaChartLine, FaCheckCircle, FaFileSignature } from 'react-icons/fa';
import { motion } from 'framer-motion';

export default function Hero() {
    const scrollToNotulensi = () => {
        document.getElementById('notulensi')?.scrollIntoView({ behavior: 'smooth' });
    };

    // Varian Animasi untuk Kontainer Teks (Kiri)
    const containerVariants = {
        hidden: { opacity: 0, x: -50 },
        visible: {
            opacity: 1,
            x: 0,
            transition: {
                staggerChildren: 0.2,
                delayChildren: 0.3,
                duration: 0.8,
                ease: "easeOut"
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
    };

    // Varian Animasi untuk Mockup (Kanan)
    const mockupVariants = {
        hidden: { opacity: 0, x: 100, rotate: 5, scale: 0.9 },
        visible: {
            opacity: 1,
            x: 0,
            rotate: -1,
            scale: 1,
            transition: { duration: 1.2, ease: "easeOut" }
        }
    };

    return (
        <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-white" id='hero'>
            {/* Background Animated Blobs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                        x: [0, 50, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-yellow-400/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        x: [0, -50, 0],
                        y: [0, 30, 0]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute -bottom-20 -left-20 w-[500px] h-[500px] bg-yellow-400/10 rounded-full blur-[100px]"
                />
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    {/* Left Content: Animasi Keluar Masuk */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.3 }}
                        className="text-left space-y-8"
                    >
                        <motion.div
                            variants={itemVariants}
                            className="inline-flex items-center gap-3 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-full text-yellow-600 font-bold text-xs uppercase tracking-widest"
                        >
                            <FaShieldAlt className="animate-pulse" /> Platform Resmi DPRD Kota Gorontalo
                        </motion.div>

                        <motion.div variants={itemVariants} className="space-y-4">
                            <h1 className="font-black text-6xl lg:text-8xl text-gray-800 leading-[0.9] tracking-tighter">
                                <span className="block italic font-light text-gray-400 text-4xl lg:text-5xl mb-2">Sistem Informasi</span>
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-500">
                                    E-SIRAD
                                </span>
                            </h1>
                            <h2 className="font-bold text-2xl lg:text-3xl text-gray-700 leading-tight">
                                Transformasi Digital untuk <span className="text-yellow-500 underline decoration-yellow-200 decoration-4 underline-offset-8">Rapat Legislatif</span> yang Modern.
                            </h2>
                        </motion.div>

                        <motion.p
                            variants={itemVariants}
                            className="text-lg text-gray-500 leading-relaxed max-w-lg"
                        >
                            Hadirkan transparansi penuh dalam pengelolaan rapat dewan. Akses terintegrasi untuk jadwal, notulensi, dan laporan hasil rapat.
                        </motion.p>

                        <motion.div variants={itemVariants} className="flex flex-wrap gap-5 pt-4">
                            <button
                                onClick={scrollToNotulensi}
                                className="group px-8 py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white font-bold text-lg rounded-2xl shadow-xl shadow-yellow-500/30 hover:shadow-yellow-500/50 hover:-translate-y-1 transition-all duration-300 flex items-center gap-3"
                            >
                                Jelajahi Notulensi
                                <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </button>
                            <button className="px-8 py-4 bg-white text-gray-700 border-2 border-gray-100 font-bold text-lg rounded-2xl hover:border-yellow-400 hover:text-yellow-500 transition-all shadow-sm">
                                Pelajari Fitur
                            </button>
                        </motion.div>
                    </motion.div>

                    {/* Right Content: Animasi Keluar Masuk + Floating Efek */}
                    <motion.div
                        variants={mockupVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.3 }}
                        className="relative hidden lg:block"
                    >
                        {/* Background Decoration */}
                        <div className="absolute -inset-4 bg-yellow-100/40 rounded-[40px] blur-2xl transform rotate-3"></div>

                        {/* Main Mockup Card */}
                        <div className="relative bg-white rounded-[32px] p-8 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden group">
                            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-400 to-yellow-500"></div>

                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-2">
                                        <div className="h-4 w-32 bg-gray-100 rounded-full"></div>
                                        <div className="h-3 w-20 bg-gray-50 rounded-full"></div>
                                    </div>
                                    <div className="w-10 h-10 rounded-2xl bg-yellow-50 flex items-center justify-center text-yellow-500 border border-yellow-100">
                                        <FaChartLine />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-3">
                                        <div className="w-8 h-8 rounded-lg bg-yellow-100 text-yellow-600 flex items-center justify-center text-xs">
                                            <FaCheckCircle />
                                        </div>
                                        <div className="h-2 w-full bg-gray-200 rounded-full"></div>
                                        <div className="h-2 w-2/3 bg-gray-100 rounded-full"></div>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-3 shadow-inner">
                                        <div className="w-8 h-8 rounded-lg bg-yellow-100 text-yellow-600 flex items-center justify-center text-xs">
                                            <FaFileSignature />
                                        </div>
                                        <div className="h-2 w-full bg-gray-200 rounded-full"></div>
                                        <div className="h-2 w-1/2 bg-gray-100 rounded-full"></div>
                                    </div>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center justify-between">
                                        <div className="h-3 w-24 bg-gray-200 rounded-full"></div>
                                        <div className="h-3 w-12 bg-gray-100 rounded-full"></div>
                                    </div>
                                    <div className="relative h-32 bg-gray-50 rounded-2xl border border-gray-100 flex items-end justify-around p-4 overflow-hidden">
                                        {[40, 70, 45, 90, 65, 80].map((h, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{ height: 0 }}
                                                whileInView={{ height: `${h}%` }}
                                                viewport={{ once: false }}
                                                transition={{ delay: 0.5 + (i * 0.1), duration: 1 }}
                                                className="w-3 bg-gradient-to-t from-yellow-400 to-yellow-500 rounded-t-full"
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Floating Badge */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -right-4 top-1/2 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3"
                            >
                                <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-white text-xs shadow-lg shadow-yellow-400/30">
                                    <FaCheckCircle />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Status</p>
                                    <p className="text-xs font-black text-gray-800 tracking-tight">Terverifikasi</p>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
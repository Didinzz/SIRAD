import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import Navbar from './Landing/Partials/Navbar';
import Footer from './Landing/Partials/Footer';
import { QRCodeSVG } from 'qrcode.react'; // Opsional: npm install qrcode.react atau gunakan image generator

export default function Verifikasi({ rapat, signer, auth }) {

    // Konfigurasi Animasi Framer Motion
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.3 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
    };

    const headerVariants = {
        hidden: { opacity: 0, x: -50 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 antialiased">
            <Head title={`Verifikasi Dokumen - ${rapat.title}`} />

            {/* 1. Navbar */}
            <Navbar auth={auth} />

            <main className="pt-24 overflow-hidden">
                {/* 2. Hero Header: Status Penanda Keaslian */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={headerVariants}
                    className="bg-slate-50 border-y border-slate-100 py-8 px-6"
                >
                    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <div className="relative bg-white p-3 rounded-xl shadow-sm border border-green-100">
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21a3.745 3.745 0 01-3.121-1.593 3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.745 3.745 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-xl font-black tracking-tight text-slate-900 uppercase italic">Autentikasi Dokumen Digital</h1>
                                <p className="text-slate-500 text-sm font-medium">Dokumen ini sah dan terdaftar dalam pangkalan data DPRD Kota Gorontalo.</p>
                            </div>
                        </div>

                        {/* Tombol Kembali ke Beranda */}
                        <motion.div whileHover={{ x: -5 }} whileTap={{ scale: 0.95 }}>
                            <Link
                                href="/"
                                className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-yellow-400 hover:text-slate-900 hover:border-yellow-400 transition-all shadow-sm"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                                Kembali ke Beranda
                            </Link>
                        </motion.div>
                    </div>
                </motion.div>

                {/* 3. Konten Utama Data */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={containerVariants}
                    className="max-w-6xl mx-auto px-6 py-12"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                        {/* Kiri: Detail Dokumen (8 Kolom) */}
                        <motion.div variants={itemVariants} className="lg:col-span-8">
                            <div className="mb-10">
                                <span className="inline-block px-2.5 py-1 bg-slate-900 text-yellow-400 text-[9px] font-bold uppercase tracking-widest rounded-md mb-3 shadow-md">
                                    Sifat: {rapat.confidentiality}
                                </span>
                                <h2 className="text-2xl font-black text-slate-900 leading-tight mb-4">
                                    {rapat.title}
                                </h2>
                                <p className="text-base text-slate-600 leading-relaxed border-l-4 border-yellow-400 pl-5 italic font-medium">
                                    "{rapat.description}"
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-10 gap-x-8">
                                <DataField label="Nomor Surat / Dokumen" value={rapat.nomor_surat} />
                                <DataField label="Lokasi Pelaksanaan" value={rapat.location} />
                                <DataField label="Waktu Pelaksanaan" value={rapat.time} />
                                <DataField label="Hari / Tanggal" value={rapat.date} />
                                <DataField label="Status Agenda" value={rapat.status} isStatus />
                            </div>
                        </motion.div>

                        {/* Kanan: Tanda Tangan & Hash (4 Kolom) */}
                        <div className="lg:col-span-4 space-y-8">



                            {/* Kartu Tanda Tangan Digital */}
                            <motion.div variants={itemVariants} className="sticky top-24 space-y-6">
                                <div className="bg-slate-900 rounded-[2rem] p-7 text-white shadow-xl relative overflow-hidden group">
                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-400 opacity-10 rounded-full blur-3xl group-hover:opacity-20 transition-opacity"></div>

                                    <div className="relative z-10">
                                        <h3 className="text-yellow-400 text-[9px] font-black uppercase tracking-[0.2em] mb-8 border-b border-slate-800 pb-2">Tanda Tangan Digital</h3>

                                        <div className="space-y-5">
                                            <div>
                                                <p className="text-slate-400 text-[9px] uppercase font-bold tracking-widest mb-1 italic">Pejabat Berwenang</p>
                                                <p className="text-lg font-bold leading-tight tracking-wide text-white">{signer.name}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 text-[9px] uppercase font-bold tracking-widest mb-1 italic">Jabatan Struktural</p>
                                                <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider leading-relaxed">{signer.jabatan}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 text-[9px] uppercase font-bold tracking-widest mb-1 italic">Identitas NIP</p>
                                                <p className="text-base font-mono text-slate-200 tracking-tighter">{signer.nip}</p>
                                            </div>
                                        </div>

                                        <div className="mt-8 pt-5 border-t border-slate-800 flex items-center gap-4">
                                            <motion.div
                                                animate={{ rotate: [0, 10, -10, 0] }}
                                                transition={{ repeat: Infinity, duration: 4 }}
                                                className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center text-slate-900 shadow-lg shadow-yellow-400/20"
                                            >
                                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
                                                </svg>
                                            </motion.div>
                                            <p className="text-[11px] text-slate-500 leading-tight uppercase font-black tracking-tighter">
                                                Terverifikasi oleh <br /> <span className="text-slate-300 font-medium lowercase italic">keamanan e-sirad</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Kartu QR Code Verifikasi (Visual Penjamin) */}
                                <motion.div variants={itemVariants} className="bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">QR Verifikasi Dokumen</p>
                                    <div className="bg-white p-3 rounded-2xl shadow-inner border border-slate-100">
                                        <QRCodeSVG
                                            value={window.location.href}
                                            size={140}
                                            fgColor="#0f172a"
                                            includeMargin={false}
                                        />
                                    </div>
                                    <p className="mt-4 text-[9px] text-slate-400 font-medium">Pindai kode untuk memvalidasi <br /> keaslian melalui perangkat lain.</p>
                                </motion.div>

                                {/* Bagian Jejak Audit Hash */}
                                <div className="px-2">
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 italic">Jejak Audit Digital (ID Hash)</p>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 shadow-inner group hover:bg-slate-100 transition-colors">
                                        <p className="text-[10px] font-mono text-slate-400 break-all leading-normal tracking-tight group-hover:text-slate-600 transition-colors">
                                            {rapat.hash}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>


                        </div>
                    </div>
                </motion.div>
            </main>

            {/* 4. Footer */}
            <Footer />
        </div>
    );
}

{/* Komponen Helper dengan Ukuran Font Normal */ }
function DataField({ label, value, isStatus = false }) {
    return (
        <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-black text-yellow-600 uppercase tracking-[0.15em]">{label}</span>
            {isStatus ? (
                <div>
                    <span className="inline-block px-4 py-1.5 bg-slate-900 text-yellow-400 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-900/10">
                        {value}
                    </span>
                </div>
            ) : (
                <span className="text-lg font-bold text-slate-900 leading-snug tracking-tight">{value}</span>
            )}
        </div>
    );
}
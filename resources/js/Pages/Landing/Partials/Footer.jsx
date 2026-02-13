import React from 'react';
import { Link } from '@inertiajs/react';
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaMapMarkerAlt, FaPhone, FaEnvelope, FaHeart, FaChevronUp } from 'react-icons/fa';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { motion } from 'framer-motion';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Varian Animasi Reusable
    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
        }
    };

    const fadeInLeft = {
        hidden: { opacity: 0, x: 30 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
        }
    };

    const fadeInRight = {
        hidden: { opacity: 0, x: -30 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 2, ease: [0.22, 1, 0.36, 1] }
        }
    };

    return (
        <footer className="bg-[#050505] text-gray-500 py-20 relative overflow-hidden border-t border-white/5" id="contact">
            {/* Dekorasi Cahaya Halus */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 mb-20">

                    {/* Column 1: Deskripsi Formal */}
                    <motion.div
                        variants={fadeInRight}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.3 }}
                        className="lg:col-span-1 space-y-8"
                    >
                        <Link href="/" className="flex items-center gap-4 group">
                            <div className="p-2 bg-yellow-500 rounded-xl shadow-lg shadow-yellow-500/20">
                                <ApplicationLogo className="w-8 h-8 text-black" />
                            </div>
                            <div>
                                <h1 className="font-black text-2xl text-white tracking-tighter leading-none">E-SIRAD</h1>
                                <p className="text-[9px] font-black text-yellow-500 tracking-[0.3em] uppercase mt-1">DPRD Kota Gorontalo</p>
                            </div>
                        </Link>

                        <p className="text-sm leading-relaxed text-gray-400 font-medium">
                            Sistem Informasi Rapat Digital (E-SIRAD) merupakan platform resmi Sekretariat DPRD Kota Gorontalo yang dirancang untuk mengoptimalkan transparansi, akuntabilitas, dan efisiensi dalam pengelolaan dokumentasi dan penjadwalan rapat legislatif demi terwujudnya tata kelola pemerintahan yang modern.
                        </p>

                        <div className="flex gap-3">
                            <SocialLink icon={<FaFacebookF />} href="https://www.facebook.com/dprdkotagorontalo/" />
                            <SocialLink icon={<FaInstagram />} href="https://www.instagram.com/dprd.kotagorontalo/" />
                            <SocialLink icon={<FaYoutube />} href="https://www.youtube.com/@dprdkotagorontalo7448" />
                        </div>
                    </motion.div>

                    {/* Column 2: Kontak Resmi */}
                    <motion.div
                        variants={fadeInUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.3 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-8"
                    >
                        <h4 className="font-black text-white text-sm uppercase tracking-[0.2em]">Hubungi Kami</h4>
                        <ul className="space-y-5">
                            <ContactItem
                                icon={<FaMapMarkerAlt />}
                                text="Jl. Prof. Dr. Jhon Aryo Katili No.19, Kota Gorontalo, Gorontalo"
                            />
                            <ContactItem
                                icon={<FaPhone />}
                                text="(0435) 821004"
                            />
                            <ContactItem
                                icon={<FaEnvelope />}
                                text="dekotgorontalo@gmail.com"
                            />
                        </ul>
                    </motion.div>

                    {/* Column 3: Developer Note & Back to Top */}
                    <motion.div
                        variants={fadeInLeft}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: false, amount: 0.3 }}
                        transition={{ delay: 0.4 }}
                        className="space-y-8 lg:text-right flex flex-col lg:items-end"
                    >
                        <h4 className="font-black text-white text-sm uppercase tracking-[0.2em]">Pengembangan</h4>
                        <div className="bg-white/5 p-6 rounded-[24px] border border-white/5 space-y-3 max-w-sm">
                            <p className="text-xs leading-relaxed text-gray-400 font-medium">
                                Dikembangkan oleh <span className="text-white font-bold">Didin Septyadi Zakaria & April Agaatz</span> (NIM 531422065 & 531422055) sebagai wujud pengembangan sistem program magang reguler Universitas Negeri Gorontalo, Fakultas Teknik, Jurusan Teknik Informatika.
                            </p>
                        </div>
                        <button
                            onClick={scrollToTop}
                            className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center text-black hover:scale-110 active:scale-95 transition-all shadow-xl shadow-yellow-500/20 group"
                        >
                            <FaChevronUp className="group-hover:-translate-y-1 transition-transform" />
                        </button>
                    </motion.div>
                </div>

                {/* Bottom Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: false }}
                    className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em]"
                >
                    <p className="text-gray-600">
                        &copy; {currentYear} <span className="text-gray-400">Sekretariat DPRD Kota Gorontalo</span>. All Rights Reserved.
                    </p>
                    <div className="flex items-center gap-2 text-gray-600">
                        Made with <FaHeart className="text-red-500/50 animate-pulse" /> for Gorontalo, "Torang beken bae"
                    </div>
                </motion.div>
            </div>
        </footer>
    );
}

// Helper Components
function SocialLink({ icon, href }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-black transition-all duration-500">
            {icon}
        </a>
    );
}

function ContactItem({ icon, text }) {
    return (
        <li className="flex items-start gap-4 group">
            <div className="mt-1 text-yellow-500 group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <span className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors leading-snug">
                {text}
            </span>
        </li>
    );
}
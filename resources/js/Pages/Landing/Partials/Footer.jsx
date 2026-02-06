import React from 'react';
import { Link } from '@inertiajs/react';
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaMapMarkerAlt, FaPhone, FaEnvelope, FaChevronRight, FaHeart } from 'react-icons/fa';
import ApplicationLogo from '@/Components/ApplicationLogo'; // Gunakan logo Anda

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-gray-950 text-gray-400 py-16 border-t border-gray-900 font-sans" id="contact">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-16">

                    {/* Brand Column */}
                    <div className="lg:col-span-1 space-y-6">
                        <Link href="/" className="flex items-center gap-3 group">
                            <ApplicationLogo className="w-10 h-10 text-yellow-500" />
                            <div>
                                <h1 className="font-space font-bold text-2xl text-white leading-none">E-SIRAD</h1>
                                <p className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">DPRD Kota Gorontalo</p>
                            </div>
                        </Link>
                        <p className="text-sm leading-relaxed">
                            Platform ini dibuat oleh Didin Septyadi Zakaria (Fullstack deeveloper) sebagai tugas akhir kuliah di Universitas Negeri Gorontalo. salah coding😁
                        </p>
                        <div className="flex gap-4">
                            <SocialLink icon={<FaFacebookF />} href="#" />
                            <SocialLink icon={<FaTwitter />} href="#" />
                            <SocialLink icon={<FaInstagram />} href="#" />
                            <SocialLink icon={<FaYoutube />} href="#" />
                        </div>
                    </div>

                    {/* Links Column */}
                    <div>
                        <h4 className="font-space font-bold text-white text-lg mb-6">Platform</h4>
                        <ul className="space-y-4">
                            <FooterLink href="#" label="Beranda" />
                            <FooterLink href="#features" label="Fitur Unggulan" />
                            <FooterLink href="#agenda" label="Agenda Rapat" />
                            <FooterLink href="#notulensi" label="Dokumentasi Publik" />
                        </ul>
                    </div>

                    {/* Info Column */}
                    <div>
                        <h4 className="font-space font-bold text-white text-lg mb-6">Informasi</h4>
                        <ul className="space-y-4">
                            <FooterLink href="#" label="Tentang DPRD" />
                            <FooterLink href="#" label="Struktur Organisasi" />
                            <FooterLink href="#" label="Peraturan Daerah" />
                            <FooterLink href="#" label="Pengaduan Masyarakat" />
                        </ul>
                    </div>

                    {/* Contact Column */}
                    <div>
                        <h4 className="font-space font-bold text-white text-lg mb-6">Kontak Kami</h4>
                        <ul className="space-y-6">
                            <li className="flex items-start gap-3">
                                <FaMapMarkerAlt className="text-yellow-500 mt-1 flex-shrink-0" />
                                <span className="text-sm">Jl. Prof. Dr. Jhon Aryo Katili No.19 (Eks Andalas), Kota Gorontalo</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <FaPhone className="text-yellow-500 flex-shrink-0" />
                                <span className="text-sm">(0435) 821004</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <FaEnvelope className="text-yellow-500 flex-shrink-0" />
                                <span className="text-sm">dekotgorontalo@gmail.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
                    <p>&copy; {currentYear} Sekretariat DPRD Kota Gorontalo. Hak Cipta Dilindungi.</p>
                    <p className="flex items-center gap-1">
                        Dibuat dengan <FaHeart className="text-red-500 animate-pulse" /> untuk Transparansi
                    </p>
                </div>
            </div>
        </footer>
    );
}

// Helper Components
function SocialLink({ icon, href }) {
    return (
        <a href={href} className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-white transition-all duration-300 shadow-lg hover:-translate-y-1">
            {icon}
        </a>
    );
}

function FooterLink({ href, label }) {
    return (
        <li>
            <a href={href} className="flex items-center gap-2 hover:text-yellow-500 transition-colors group">
                <FaChevronRight className="text-xs text-gray-600 group-hover:text-yellow-500 transition-colors" />
                {label}
            </a>
        </li>
    );
}
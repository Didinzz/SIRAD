import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { FaBars, FaTimes } from 'react-icons/fa'; // Import ikon menu

export default function Navbar({ auth }) {
    const [scrolled, setScrolled] = useState(false);
    const [isOpen, setIsOpen] = useState(false); // State untuk menu mobile

    // Efek Scroll
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Fungsi Scroll
    const scrollTo = (id) => {
        const element = document.getElementById(id);
        if (element) {
            const offset = 80;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            window.scrollTo({ top: offsetPosition, behavior: "smooth" });
            setIsOpen(false); // Tutup menu mobile setelah klik
        }
    };

    // Helper untuk tombol Login/Dashboard
    const AuthButton = ({ mobile = false }) => {
        const baseClass = mobile
            ? "block w-full text-center px-6 py-3 mt-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white font-bold rounded-xl shadow-lg"
            : "hidden md:block px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white font-bold rounded-full shadow-lg shadow-yellow-500/30 hover:-translate-y-0.5 hover:shadow-yellow-500/50 transition-all";

        if (auth.user) {
            const dashboardRoute = auth.user.role === 'admin' ? 'dashboard.admin' : 'dashboard.notulis';
            return (
                <Link href={route(dashboardRoute)} className={baseClass}>
                    Dashboard
                </Link>
            );
        }
        return (
            <Link href={route('login')} className={baseClass}>
                Login
            </Link>
        );
    };

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled || isOpen ? 'bg-white shadow-md py-2' : 'bg-white/80 backdrop-blur-md py-4'} border-b border-yellow-500/10`}>
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 group z-50 relative">
                        <ApplicationLogo className="w-10 h-10 md:w-12 md:h-12 transition-transform duration-300 group-hover:rotate-12" />
                        <div>
                            <h1 className="font-space font-bold text-xl md:text-2xl text-gray-900 leading-none">E-SIRAD</h1>
                            <p className="text-[10px] md:text-xs font-bold text-gray-500 tracking-widest uppercase">Digital Platform</p>
                        </div>
                    </Link>

                    {/* Desktop Menu */}
                    <ul className="hidden md:flex items-center gap-8 font-semibold text-gray-600">
                        <li><button onClick={() => scrollTo('features')} className="hover:text-yellow-600 transition-colors">Fitur</button></li>
                        <li><button onClick={() => scrollTo('agenda')} className="hover:text-yellow-600 transition-colors">Agenda</button></li>
                        <li><button onClick={() => scrollTo('notulensi')} className="hover:text-yellow-600 transition-colors">Dokumentasi</button></li>
                        <li><button onClick={() => scrollTo('stats')} className="hover:text-yellow-600 transition-colors">Statistik</button></li>
                    </ul>

                    {/* Desktop Auth Button */}
                    <div className="hidden md:block">
                        <AuthButton />
                    </div>

                    {/* Mobile Hamburger Button */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="md:hidden text-gray-600 focus:outline-none p-2 z-50 relative"
                    >
                        {isOpen ? <FaTimes className="text-2xl" /> : <FaBars className="text-2xl" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <div className={`fixed inset-0 bg-white z-40 flex flex-col pt-24 px-6 transition-transform duration-300 ease-in-out md:hidden ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <ul className="flex flex-col gap-6 text-lg font-bold text-gray-700">
                    <li>
                        <button onClick={() => scrollTo('features')} className="w-full text-left py-2 border-b border-gray-100 hover:text-yellow-600">
                            Fitur Unggulan
                        </button>
                    </li>
                    <li>
                        <button onClick={() => scrollTo('agenda')} className="w-full text-left py-2 border-b border-gray-100 hover:text-yellow-600">
                            Agenda Kegiatan
                        </button>
                    </li>
                    <li>
                        <button onClick={() => scrollTo('notulensi')} className="w-full text-left py-2 border-b border-gray-100 hover:text-yellow-600">
                            Dokumentasi Rapat
                        </button>
                    </li>
                    <li>
                        <button onClick={() => scrollTo('stats')} className="w-full text-left py-2 border-b border-gray-100 hover:text-yellow-600">
                            Statistik Data
                        </button>
                    </li>
                </ul>

                <div className="mt-auto mb-10">
                    <AuthButton mobile={true} />
                </div>
            </div>
        </nav>
    );
}
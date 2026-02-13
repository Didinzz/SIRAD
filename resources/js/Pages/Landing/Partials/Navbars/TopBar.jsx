import React from 'react';
import { Link } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import NavbarButton from './NavbarButton';
import { motion } from 'framer-motion';
import Reveal from '@/Components/Reveal';

const TopBar = ({ isOpen, setIsOpen, scrolled }) => {
    return (
        <header className="fixed top-0 left-0 right-0 px-8 py-4 flex justify-between items-center z-[100] pointer-events-none">
            {/* Logo Section */}
            <Reveal mode='fade-right' duration={1000} delay={200}>
                <Link href="/" className={`flex items-center gap-3 relative pointer-events-auto transition-all duration-300 ${isOpen ? 'opacity-0 -translate-x-10' : 'opacity-100'}`}>
                    <div className="bg-white p-1.5 rounded-xl shadow-sm border border-yellow-100">
                        <ApplicationLogo className="w-10 h-10" />
                    </div>
                    {/* Text Logo: Hilang saat sidebar buka di mobile agar tidak berantakan */}
                    <div className={`flex flex-col transition-all duration-300 `}>
                        <h1 className="font-black text-2xl text-gray-900 leading-none">E-SIRAD</h1>
                        <p className="text-[10px] font-bold text-yellow-600 tracking-widest uppercase">Kota Gorontalo</p>
                    </div>
                </Link>
            </Reveal>

            {/* Tombol Hamburger */}
            <Reveal mode='fade-left' duration={1000} delay={200}>
                <div className="pointer-events-auto">
                    <NavbarButton isOpen={isOpen} setIsOpen={setIsOpen} />
                </div>
            </Reveal>
        </header>
    );
};

export default TopBar;
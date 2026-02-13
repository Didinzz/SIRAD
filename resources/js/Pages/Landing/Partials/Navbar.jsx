import React, { useState, useEffect } from 'react';
import TopBar from './Navbars/TopBar';
import Sidebar from './Navbars/Sidebar';
import Reveal from '@/Components/Reveal';

export default function Navbar({ auth }) {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Deteksi scroll untuk efek glassmorphism pada TopBar
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);

        return () => window.removeEventListener('scroll', handleScroll);
    }, [isOpen]);

    return (
        <>
            <div className={`fixed top-0 left-0 right-0 h-[76px] transition-all duration-500 z-[40] ${scrolled && !isOpen ? 'bg-white/80 backdrop-blur-md shadow-sm opacity-100' : 'opacity-0'
                }`} />

            {/* LAYER 2 & 3: Overlay (z-50) dan Sidebar (z-60) */}
            <Sidebar
                isOpen={isOpen}
                closeMenu={() => setIsOpen(false)}
                auth={auth}
            />

            {/* LAYER 4: Konten Navbar (Logo & Button) - Z-index Tertinggi */}
            <TopBar
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                scrolled={scrolled} // Tetap dikirim untuk logika warna logo jika perlu
            />
        </>
    );
}
import React from 'react';
import Reveal from '@/Components/Reveal';

const CustomHeader = ({ auth, currentDate }) => (
    <Reveal mode="fade-down" delay={400} className='relative z-0 pt-12 w-full overflow-visible'>

        {/* HEADER BOX */}
        <div className="relative bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-[2rem] shadow-xl">

            <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] pointer-events-none">

                {/* 1. Cahaya Putih Kanan Atas (Lebih masuk & menyatu) */}
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-72 h-72 rounded-full bg-white opacity-30 blur-[90px] mix-blend-overlay"></div>

                {/* 2. Cahaya Oranye Kiri Bawah (Lebih lembut & mengisi sudut) */}
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-orange-600 opacity-20 blur-[80px] mix-blend-multiply"></div>

                {/* 3. (BARU) Penyeimbang Tengah-Kiri */}
                <div className="absolute top-1/2 left-12 -translate-y-1/2 w-32 h-32 rounded-full bg-yellow-300 opacity-20 blur-[60px]"></div>

                {/* Pattern */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            </div>

            {/* LAYER DEKORASI (Background) */}
            <div className="absolute inset-0 overflow-hidden rounded-[2.5rem]">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-20 blur-[80px]"></div>
                <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 rounded-full bg-orange-500 opacity-20 blur-[60px]"></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            </div>

            {/* CONTENT GRID */}
            <div className="relative max-w-7xl mx-auto flex items-center justify-between px-6 pt-10 pb-20 sm:px-10 lg:px-16">

                {/* TEKS (KIRI) */}
                <div className="text-white z-10 flex-1 relative pr-4">
                    <div className="flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold border border-white/30 text-white shadow-sm">
                            Dashboard Admin
                        </span>
                    </div>

                    {/* PERBAIKAN UKURAN FONT: Lebih Kecil & Responsif */}
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-white drop-shadow-md leading-tight">
                        Selamat Datang, <br /> {auth.user.name}
                    </h1>

                    <p className="mt-2 text-yellow-50 text-sm md:text-base font-medium opacity-95 max-w-lg">
                        Ringkasan aktivitas E-SIRAD pada <span className="font-bold bg-white/20 px-2 py-0.5 rounded text-white">{currentDate}</span>
                    </p>
                </div>

                <div className="
                   hidden md:block absolute bottom-[-20px] z-20 pointer-events-none
                    right-0 md:w-[280px] md:h-[125%] 
                    lg:right-4 lg:w-[450px] lg:h-[140%]
                ">
                    <img
                        src="/images/rapat.png"
                        alt="Ilustrasi Rapat"
                        className="w-full h-full object-contain object-bottom drop-shadow-2xl"
                    />
                </div>
            </div>
        </div>
    </Reveal>
);

export default CustomHeader;
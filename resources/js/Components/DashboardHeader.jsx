import ApplicationLogo from '@/Components/ApplicationLogo'
import React from 'react'
import { FaCalendarCheck, FaEnvelope, FaHandshake, FaStar, FaUsers } from 'react-icons/fa6'

const DashboardHeader = ({ userName, currentDate }) => {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 shadow-2xl">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-24 -translate-x-24"></div>

            {/* Content */}
            <div className="relative z-10 p-8">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    {/* Logo dan Nama Aplikasi */}
                    <div className="flex items-center gap-4">
                        {/* Logo Container */}
                        <div className="relative">
                            <div className="w-20 h-20 rounded-2xl shadow-lg flex items-center justify-center">
                                <ApplicationLogo className={`transition-all duration-300 w-16 h-16`} />
                            </div>
                        </div>

                        {/* Teks Aplikasi */}
                        <div className="text-white">
                            <h1 className="text-3xl lg:text-4xl font-bold mb-1 drop-shadow-lg">
                                E-SIRAD
                            </h1>
                            <p className="text-yellow-100 text-lg font-medium drop-shadow">
                                Sistem Informasi Manajemen Rapat
                            </p>
                            <p className="text-yellow-200 text-sm mt-1 drop-shadow">
                                Anggota Dewan Terpadu
                            </p>
                        </div>
                    </div>

                    {/* User Info dan Stats Mini */}
                    <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                        <div className="text-center">
                            <p className="text-yellow-100 text-sm font-medium">Selamat datang</p>
                            <p className="text-white font-bold text-lg">{userName}</p>
                            <div className="flex items-center justify-center gap-2 mt-2">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                <p className="text-yellow-200 text-xs">{currentDate}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DashboardHeader
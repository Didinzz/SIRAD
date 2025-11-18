import { Link } from '@inertiajs/react';
import Dropdown from '@/Components/Dropdown'; // Komponen dropdown Breeze
import { FaBars, FaSearch, FaUser, FaChevronDown, FaUserCircle } from 'react-icons/fa'; // Ikon baru
import { FaArrowRightFromBracket  } from "react-icons/fa6";

export default function Header({ user, onToggleMobileMenu, onToggleDesktopMenu, onLogoutClick }) {

    // Ambil inisial nama jika ada
    const userInitials = user.name ? user.name.charAt(0).toUpperCase() : <FaUser />;

    return (
        <header className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-40">
            <div className="flex items-center justify-between">
                {/* Kiri: Tombol Toggle & Breadcrumb */}
                <div className="flex items-center space-x-4">
                    <button onClick={onToggleMobileMenu} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
                        <FaBars className="text-gray-700" />
                    </button>
                    <button onClick={onToggleDesktopMenu} className="hidden lg:block p-2 rounded-lg hover:bg-gray-100">
                        <FaBars className="text-gray-700" />
                    </button>
                    <nav aria-label="Breadcrumb">
                        <ol className="flex items-center space-x-2 text-sm">
                            <li><Link href={route('dashboard.admin')} className="text-gray-500 hover:text-gray-700">Dashboard</Link></li>
                            {/* Breadcrumb dinamis bisa ditambahkan di sini nanti */}
                        </ol>
                    </nav>
                </div>

                {/* Tengah: Search */}
                <div className="hidden md:block flex-1 max-w-md mx-8">
                    <div className="relative">
                        <FaSearch className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input type="search" placeholder="Cari rapat, OPD, atau dokumen..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent" />
                    </div>
                </div>

                {/* Kanan: Info & Dropdown User */}
                <div className="flex items-center space-x-4">
                    <div className="hidden md:block text-right">
                        <div className="font-semibold text-sm">E-SIRAD | DPRD Kota Gorontalo</div>
                        <div className="text-xs text-gray-600 capitalize">
                            {user.name} | {user.role}
                        </div>
                    </div>

                    {/* Dropdown User Bawaan Breeze */}
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            >
                                <div className="w-8 h-8 bg-esirad rounded-full flex items-center justify-center">
                                    <span className="font-semibold text-esirad-text">{userInitials}</span>
                                </div>
                                <FaChevronDown className="text-xs text-gray-500" />
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content align="right" width="48">
                            <div className="px-4 py-3">
                                <div className="font-medium text-base text-gray-800">{user.name}</div>
                                <div className="font-medium text-sm text-gray-500">{user.email}</div>
                            </div>

                            <Dropdown.Link href={route('profile.edit')} className='flex items-center justify-start gap-1'>
                                <FaUserCircle className="w-6" />
                                <span className='text-base font-semibold'>Profil</span>
                                
                            </Dropdown.Link>

                            {/* <Dropdown.Link href="#">
                                <FaCog className="w-4 mr-3" />
                                Pengaturan
                            </Dropdown.Link> */}

                            <div className="border-t border-gray-200"></div>

                            <button
                                type="button"
                                onClick={onLogoutClick}
                                className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                                <FaArrowRightFromBracket  className="w-4 mr-3" />
                                Keluar
                            </button>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </div>
        </header>
    );
}
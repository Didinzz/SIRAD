import { Link } from '@inertiajs/react';
import Dropdown from '@/Components/Dropdown';
import { FaBars, FaUser, FaChevronDown, FaUserCircle, FaChevronRight } from 'react-icons/fa'; // Hapus FaSearch, Tambah FaChevronRight
import { FaArrowRightFromBracket } from "react-icons/fa6";

export default function Header({ user, onToggleMobileMenu, onToggleDesktopMenu, onLogoutClick, breadcrumbs = [] }) {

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

                    {/* --- BREADCRUMB DINAMIS --- */}
                    <nav aria-label="Breadcrumb" className="hidden sm:block">
                        <ol className="flex items-center space-x-2 text-sm">
                            {/* Root: Dashboard (Selalu ada) */}
                            <li>
                                <Link href={route('dashboard.admin')} className="text-gray-500 hover:text-yellow-600 font-medium">
                                    Dashboard
                                </Link>
                            </li>

                            {/* Mapping Breadcrumbs dari Props */}
                            {breadcrumbs.map((item, index) => (
                                <li key={index} className="flex items-center space-x-2">
                                    <FaChevronRight className="text-gray-300 text-xs" />
                                    {item.url ? (
                                        <Link href={item.url} className="text-gray-500 hover:text-yellow-600 font-medium">
                                            {item.label}
                                        </Link>
                                    ) : (
                                        <span className="text-gray-900 font-semibold cursor-default">
                                            {item.label}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </nav>
                </div>

                {/* Tengah: Search DIHAPUS sesuai permintaan */}
                <div className="hidden md:block flex-1"></div>

                {/* Kanan: Info & Dropdown User (TIDAK BERUBAH) */}
                <div className="flex items-center space-x-4">
                    <div className="hidden md:block text-right">
                        <div className="font-semibold text-sm">E-SIRAD | DPRD Kota Gorontalo</div>
                        <div className="text-xs text-gray-600 capitalize">
                            {user.name} | {user.role}
                        </div>
                    </div>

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

                            <div className="border-t border-gray-200"></div>

                            <button
                                type="button"
                                onClick={onLogoutClick}
                                className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                                <FaArrowRightFromBracket className="w-4 mr-3" />
                                Keluar
                            </button>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </div>
        </header>
    );
}
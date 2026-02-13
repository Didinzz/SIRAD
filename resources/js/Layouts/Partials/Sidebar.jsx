import { Link } from "@inertiajs/react";
import ApplicationLogo from "@/Components/ApplicationLogo";
import MenuSection from "@/Components/MenuSection";
import MenuItem from "@/Components/MenuItem";

export default function Sidebar({ isMobileOpen, sidebarCollapsed, isAdmin, isNotulis }) {

    const sidebarClasses = `
        fixed left-0 top-0 h-full bg-white shadow-xl z-50 flex flex-col
        transition-all duration-300
        ${sidebarCollapsed ? 'w-[80px]' : 'w-[280px]'}
        ${isMobileOpen ? 'open' : ''}
        sidebar-mobile lg:translate-x-0
    `;

    return (
        <aside id="sidebar" className={sidebarClasses}>
            {/* Header Sidebar */}
            <div className="sidebar-header p-6 relative z-10 flex-shrink-0 overflow-hidden">
                <Link href={route('welcome')} className="flex items-center space-x-4">
                    <div className={`
                            sidebar-brand-icon rounded-xl flex items-center justify-center relative z-10 flex-shrink-0 transition-all duration-300 ${sidebarCollapsed ? 'w-12 h-12' : 'w-14 h-14'}`}>
                        <ApplicationLogo
                            className={`transition-all duration-300 ${sidebarCollapsed ? 'w-8 h-8' : 'w-10 h-10'}`} />
                    </div>
                    <div
                        className={`whitespace-nowrap transition-opacity duration-100 ${sidebarCollapsed ? 'opacity-0 hidden' : 'opacity-100'}`}
                    >
                        <h2 className="font-bold text-white text-base tracking-wide">E-SIRAD</h2>
                        <p className="text-yellow-100 text-xs font-medium">DPRD Kota Gorontalo</p>
                    </div>

                </Link>
            </div>

            {/* Navigasi Menu */}
            <nav className="flex-1 px-4 py-6 sidebar-scroll overflow-y-auto" role="navigation" aria-label="Menu utama">

                <MenuSection label="Utama" isCollapsed={sidebarCollapsed}>
                    <MenuItem href={isAdmin ? route('dashboard.admin') : route('dashboard.notulis')} active={isAdmin ? 'dashboard.admin' : 'dashboard.notulis'} iconName="dashboard" isCollapsed={sidebarCollapsed}>
                        Dashboard
                    </MenuItem>
                </MenuSection>
                {isAdmin && (
                    <MenuSection label="Data Master" isCollapsed={sidebarCollapsed}>
                        <MenuItem href={route('pengguna.index')} active="pengguna.*" iconName="pengguna" isCollapsed={sidebarCollapsed}>
                            Kelola Akun
                        </MenuItem>
                        <MenuItem href={route('akd.index')} active="akd.*" iconName="akd" isCollapsed={sidebarCollapsed}>
                            Kelola AKD
                        </MenuItem>
                        <MenuItem href={route('jenis-rapat.index')} active="jenis-rapat.*" iconName="jenis-rapat" isCollapsed={sidebarCollapsed}>
                            Jenis Rapat
                        </MenuItem>
                        <MenuItem href={route('anggota.index')} active="anggota.*" iconName="anggota-dewan" isCollapsed={sidebarCollapsed}>
                            Anggota Dewan
                        </MenuItem>
                        <MenuItem href={route('mitra.index')} active="mitra.*" iconName="mitra" isCollapsed={sidebarCollapsed}>
                            Mitra Eksternal
                        </MenuItem>
                    </MenuSection>
                )}

                <MenuSection label="Jadwal" isCollapsed={sidebarCollapsed}>
                    <MenuItem href={route('rapat.index')} active="rapat.index" iconName="kelola-jadwal" isCollapsed={sidebarCollapsed}>
                        Jadwal Rapat
                    </MenuItem>
                </MenuSection>


                {isAdmin && (
                    <MenuSection label="Notifikasi" isCollapsed={sidebarCollapsed}>
                        <MenuItem href={route('notifications.index')} active="notifications.index" iconName="notifikasi" isCollapsed={sidebarCollapsed}>
                            Notifikasi Rapat
                        </MenuItem>
                    </MenuSection>

                )}

                {isNotulis && (
                    <MenuSection label="Notulensi Rapat" isCollapsed={sidebarCollapsed}>
                        <MenuItem href={route('notulensi.index')} active="notulensi.index" iconName="notulensi" isCollapsed={sidebarCollapsed}>
                            Notulensi Rapat
                        </MenuItem>
                    </MenuSection>
                )}
            </nav>
        </aside>
    );
}
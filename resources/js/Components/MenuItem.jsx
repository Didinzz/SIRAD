import { Link } from '@inertiajs/react';

// Impor semua ikon yang Anda perlukan
import { RiDashboardFill } from 'react-icons/ri';
import { FaUsers, FaSitemap, FaUserTie, FaListOl } from 'react-icons/fa';
import { IoCalendar } from 'react-icons/io5';

// Definisikan map ikon
const iconMap = {
    'dashboard': <RiDashboardFill />,
    'pengguna': <FaUsers />,
    'unit-kerja': <FaSitemap />,
    'peserta': <FaUserTie />,
    'kelola-jadwal': <IoCalendar />,
    'daftar-rapat': <FaListOl />,
};

export default function MenuItem({ href, active, iconName, isCollapsed, children }) {
    // Cek apakah link ini aktif
    const isActive = route().current(active);

    return (
        <Link
            href={href}
            // Gunakan kelas kustom .menu-item dari app.css
            className={`menu-item group relative ${isActive ? 'menu-item-active' : ''}`}
        >
            {/* Ikon */}
            <div className={`menu-icon ${isActive ? 'icon-active' : 'text-gray-600'}`}>
                {iconMap[iconName] || <i className="fas fa-question-circle"></i>}
            </div>

            {/* Teks (Sembunyikan/tampilkan dengan Tailwind) */}
            <span
                className={`sidebar-text font-medium text-gray-700 whitespace-nowrap transition-opacity duration-100 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100'
                    }`}
            >
                {children}
            </span>

            {/* Tooltip (Hanya muncul jika collapsed) */}
            {isCollapsed && (
                <div
                    className="tooltip absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap z-50 
                               invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all delay-150"
                >
                    {children}
                </div>
            )}
        </Link>
    );
}
import { Link } from '@inertiajs/react';

// Impor semua ikon yang Anda perlukan
import { RiDashboardFill, RiPresentationFill } from 'react-icons/ri';
import { FaUsers, FaSitemap, FaUserTie, FaQuestionCircle } from 'react-icons/fa';
import { SiGooglecalendar } from "react-icons/si";
import { FaBuildingUser } from 'react-icons/fa6';
import { AiFillNotification } from "react-icons/ai";
import { GiNotebook } from "react-icons/gi";

// Definisikan map ikon
const iconMap = {
    'dashboard': <RiDashboardFill />,
    'pengguna': <FaUsers />,
    'akd': <FaSitemap />,
    'anggota-dewan': <FaUserTie />,
    'kelola-jadwal': <SiGooglecalendar />,
    'mitra': <FaBuildingUser />,
    'notifikasi': <AiFillNotification />,
    'notulensi': <GiNotebook />,
    'jenis-rapat': <RiPresentationFill />,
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
                {iconMap[iconName] || <FaQuestionCircle />}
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
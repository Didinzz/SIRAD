import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import toast, {Toaster} from 'react-hot-toast';
import Sidebar from './Partials/Sidebar';
import Header from './Partials/Header';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import Spinner from '@/Components/Spinner';
import { FaExclamation } from 'react-icons/fa6';

export default function DashboardLayout({ header, children }) {
    const { auth, flash } = usePage().props;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [showingLogoutModal, setShowingLogoutModal] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success, { duration: 5000 });
        if (flash?.error) toast.error(flash.error , { duration: 5000 });
        if (flash?.info) toast(flash.info, { duration: 5000 });
    }, [flash?.success, flash?.error, flash?.info]);

    const submitLogout = (e) => {
        e.preventDefault();
        setIsLoggingOut(true);
        router.post(route('logout'));
    }


    return (
        <div className="min-h-screen bg-gray-100">
            {/* Toaster Notifikasi */}
            <Toaster position="top-right" reverseOrder={false} />

            {/* Mobile Overlay */}
            <div
                className={`fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden ${showingNavigationDropdown ? 'block' : 'hidden'}`}
                onClick={() => setShowingNavigationDropdown(false)}
            ></div>

            {/* Sidebar */}
            <Sidebar
                user={auth.user}
                isMobileOpen={showingNavigationDropdown}
                sidebarCollapsed={sidebarCollapsed}
            />

            {/* Main Content */}
            <div
                id="mainContent"
                className={`transition-[margin-left] duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-[280px]'}`}
            >
                {/* Header */}
                <Header
                    user={auth.user}
                    onToggleMobileMenu={() => setShowingNavigationDropdown(true)}
                    onToggleDesktopMenu={() => setSidebarCollapsed(!sidebarCollapsed)}
                    onLogoutClick={() => setShowingLogoutModal(true)}
                />

                {/* Konten Halaman */}
                <main>
                    {children}
                </main>
            </div>

            {/* Modal Logout */}
            <Modal show={showingLogoutModal} onClose={() => setShowingLogoutModal(false)}>
                <form onSubmit={submitLogout} className="p-6">
                    <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                            <FaExclamation className="text-yellow-600 text-xl" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Konfirmasi Keluar</h3>
                    </div>
                    <p className="text-gray-600 mb-6">Anda yakin ingin keluar dari E-SIRAD?</p>
                    <div className="flex space-x-3 justify-end">
                        <SecondaryButton type="button" onClick={() => setShowingLogoutModal(false)} disabled={isLoggingOut}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={isLoggingOut}>
                            {isLoggingOut ? <Spinner text='keluar...' /> : 'Keluar'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

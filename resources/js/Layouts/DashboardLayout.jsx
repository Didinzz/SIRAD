import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from './Partials/Sidebar';
import Header from './Partials/Header';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import Spinner from '@/Components/Spinner';
import { FaExclamation } from 'react-icons/fa6';

export default function DashboardLayout({ header, children, breadcrumbs }) {
    const { auth, flash, errors } = usePage().props;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [showingLogoutModal, setShowingLogoutModal] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        if (!flash) return;

        if (flash.success) {
            toast.success(flash.success, { duration: 5000 });
        }
        if (flash.error) {
            toast.error(flash.error, { duration: 5000 });
        }
        if (flash.info) {
            toast(flash.info, { duration: 5000 });
        }

        if (!flash.success) {
            const keys = Object.keys(errors);
            if (keys.length > 0) {
                const firstMsg = errors[keys[0]];
                const message = Array.isArray(firstMsg) ? firstMsg[0] : firstMsg;
                toast.error(message ?? 'Periksa kembali input Anda.', { duration: 5000 });
            }
        }

    }, [flash?.key]); 

    const submitLogout = (e) => {
        e.preventDefault();
        setIsLoggingOut(true);
        router.post(route('logout'));
    }


    const isAdmin = auth.user.role === 'admin';
    const isNotulis = auth.user.role === 'notulis';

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
                isAdmin={isAdmin}
                isNotulis={isNotulis}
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
                    breadcrumbs={breadcrumbs}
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
